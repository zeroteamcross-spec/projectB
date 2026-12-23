import { createPageLifecycle } from "../../../core/lifecycle.js";
import { hostForRole } from "../../../core/roleHosts.js";
import { Button } from "../../../ui/primitives/button.js";
import { confirmDialog } from "../../../ui/primitives/confirmDialog.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { ProofFilePicker } from "../../../ui/primitives/proofFilePicker.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { apiErrorMessage } from "../../../utils/apiErrorMessage.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { formatDate } from "../../../utils/formatDate.js";
import { parseServerDateTime } from "../../../utils/subscriptionPaymentState.js";
import {
  AdminFilterBar,
  AdminList,
  AdminPage,
  AdminPageHeader,
  AdminStats,
  adminAction,
  adminActions,
  adminInitials,
  adminMain,
  adminMessage,
  adminPagerFor,
  adminPill,
  adminStack,
} from "../components/adminUi.js";
import {
  ADMIN_PARTNERS_PATH,
  ADMIN_PARTNER_COMMISSIONS_PATH,
  ADMIN_PARTNER_PAYOUTS_PATH,
  adminPartnerService,
} from "../services/adminPartnerService.js";
import { partnerReferralLink } from "../../partner/services/partnerReferralCode.js";

/**
 * Menu admin "Mitra Carlynk" (docs/RANCANGAN_MITRA_CARLYNK.md bagian 6): tiga
 * tab dalam satu menu.
 * - Daftar Mitra: cari, lihat detail, Nonaktifkan/Aktifkan.
 * - Komisi: semua komisi Mitra.
 * - Pencairan: komisi sampai Minggu 23.59 WIB yang minimal Rp50.000,
 *   tombol "Sudah ditransfer" dengan bukti, dan riwayat transfer.
 */
const TABS = [
  { key: "partners", label: "Daftar Mitra", path: ADMIN_PARTNERS_PATH },
  { key: "commissions", label: "Komisi", path: ADMIN_PARTNER_COMMISSIONS_PATH },
  { key: "payouts", label: "Pencairan", path: ADMIN_PARTNER_PAYOUTS_PATH },
];
const PAGE_SIZE = 10;
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

export function AdminPartnersPage() {
  return createPartnerAdminPage("partners");
}

export function AdminPartnerCommissionsPage() {
  return createPartnerAdminPage("commissions");
}

export function AdminPartnerPayoutsPage() {
  return createPartnerAdminPage("payouts");
}

function createPartnerAdminPage(tab) {
  let root = null;
  let disposed = false;
  const state = {
    loading: true,
    error: "",
    data: null,
    filters: { search: "", status: "" },
    page: 1,
    pageSize: PAGE_SIZE,
    togglingId: null,
  };

  const loaders = {
    partners: () => adminPartnerService.partners(state.filters),
    commissions: () => adminPartnerService.commissions(state.filters),
    payouts: async () => {
      const [pending, history] = await Promise.all([adminPartnerService.pendingPayouts(), adminPartnerService.payouts()]);
      return { pending, history };
    },
  };

  async function load() {
    state.loading = true;
    state.error = "";
    render();
    try {
      const data = await loaders[tab]();
      if (disposed) return;
      state.data = data;
    } catch (error) {
      if (disposed) return;
      state.data = null;
      state.error = apiErrorMessage(error, "Data Mitra belum bisa dimuat.");
    }
    state.loading = false;
    render();
  }

  const actions = {
    reload: load,
    applyFilters(values) {
      state.filters = { search: values.search ?? "", status: values.status ?? "" };
      state.page = 1;
      load();
    },
    changePage(page) {
      state.page = page;
      render();
    },
    changePageSize(size) {
      state.pageSize = size;
      state.page = 1;
      render();
    },
    openPartner(partner) {
      openPartnerDetail(partner);
    },
    async toggleStatus(partner) {
      const deactivate = partner.status === "active";
      const confirmed = await confirmDialog(deactivate
        ? {
          title: "Nonaktifkan Mitra?",
          message: `${partner.full_name} (${partner.referral_code})`,
          warning: "Link Mitra ini tidak lagi mencatat showroom baru. Komisi yang sudah tercatat tetap dibayar, showroom yang sudah dibawanya tetap memberi komisi saat membayar paket pertama, dan Mitra tetap bisa masuk ke akunnya.",
          confirmLabel: "Nonaktifkan",
          tone: "danger",
          key: "admptr-status-confirm",
        }
        : {
          title: "Aktifkan Mitra lagi?",
          message: `${partner.full_name} (${partner.referral_code})`,
          description: "Link Mitra ini kembali mencatat showroom baru yang mendaftar.",
          confirmLabel: "Aktifkan",
          tone: "info",
          key: "admptr-status-confirm",
        });
      if (!confirmed || disposed) return;
      state.togglingId = partner.id;
      render();
      try {
        await adminPartnerService.setStatus(partner.id, deactivate ? "inactive" : "active");
        showToast(deactivate ? `${partner.full_name} dinonaktifkan.` : `${partner.full_name} diaktifkan lagi.`, { type: "success" });
        state.togglingId = null;
        load();
      } catch (error) {
        state.togglingId = null;
        render();
        showToast(apiErrorMessage(error, "Status Mitra belum berubah."), { type: "error" });
      }
    },
    openPayout(candidate, pending) {
      openPayoutModal(candidate, pending, () => load());
    },
  };

  function render() {
    if (!root || disposed) return;
    const page = AdminPage({ id: "admptr_page", ds: "admin-partners" });
    page.append(
      AdminPageHeader({
        id: "admptr_header",
        title: "Mitra Carlynk",
        actions: [adminAction({ id: "admptr_reload_button", label: "Muat ulang", icon: "refresh", variant: "netral", onClick: () => load() })],
      }),
      tabs(tab),
    );
    if (state.error) {
      page.append(adminMessage({ id: "admptr_error", text: state.error, tone: "danger" }));
    }
    if (tab === "partners") page.append(...partnersTab(state, actions));
    if (tab === "commissions") page.append(...commissionsTab(state, actions));
    if (tab === "payouts") page.append(...payoutsTab(state, actions));
    root.replaceChildren(page);
  }

  return createPageLifecycle({
    bootstrap() {
      disposed = false;
    },
    mount() {
      root = document.createElement("div");
      root.id = `admptr_${tab}_root`;
      load();
      return root;
    },
    hydrate() {
      render();
    },
    dispose() {
      disposed = true;
      root = null;
    },
  });
}

function tabs(active) {
  const nav = document.createElement("nav");
  nav.id = "admptr_tabs";
  nav.className = "adu-tabs";
  nav.setAttribute("aria-label", "Menu Mitra Carlynk");
  TABS.forEach((item) => {
    const link = document.createElement("a");
    link.id = `admptr_tab_${item.key}`;
    link.href = item.path;
    link.className = item.key === active ? "adu-tab is-active" : "adu-tab";
    link.textContent = item.label;
    if (item.key === active) {
      link.setAttribute("aria-current", "page");
    }
    nav.append(link);
  });
  return nav;
}

/* ---------- Daftar Mitra ---------- */

function partnersTab(state, actions) {
  const partners = Array.isArray(state.data) ? state.data : [];
  const stats = AdminStats({
    id: "admptr_partner_stats",
    loading: state.loading,
    items: [
      { id: "admptr_stat_partners", label: "Jumlah Mitra", value: partners.length, icon: "users", tone: "brand" },
      { id: "admptr_stat_active", label: "Mitra aktif", value: partners.filter((p) => p.status === "active").length, icon: "circleCheck", tone: "green" },
      { id: "admptr_stat_showrooms", label: "Showroom dibawa", value: sum(partners, (p) => p.showrooms_registered), icon: "showroom", tone: "sky" },
      { id: "admptr_stat_ready", label: "Komisi belum ditransfer", value: formatCurrency(sum(partners, (p) => p.commission?.ready)), icon: "commission", tone: "amber" },
    ],
  });
  const filter = AdminFilterBar({
    id: "admptr_partner_filter",
    search: { id: "admptr_partner_search", name: "search", value: state.filters.search, placeholder: "Cari nama, kode, email, atau WhatsApp" },
    selects: [{
      id: "admptr_partner_status", name: "status", label: "Status Mitra", value: state.filters.status,
      options: [{ value: "", label: "Semua status" }, { value: "active", label: "Aktif" }, { value: "inactive", label: "Nonaktif" }],
    }],
    applyId: "admptr_partner_apply",
    resetId: "admptr_partner_reset",
    onApply: actions.applyFilters,
  });
  const rows = pageRows(partners, state);
  const list = AdminList({
    id: "admptr_partner_list",
    title: "Daftar Mitra",
    count: `${partners.length} Mitra`,
    loading: state.loading,
    rows,
    rowId: (partner) => `admptr_partner_${partner.id}`,
    rowClassName: (partner) => (partner.status === "inactive" ? "is-muted" : ""),
    template: "minmax(0, 1.6fr) minmax(0, 1.1fr) minmax(0, 0.9fr) minmax(0, 1.1fr) minmax(0, 0.7fr) 15rem",
    columns: [
      {
        label: "Mitra",
        render: (p) => adminMain({ lead: { initials: adminInitials(p.full_name) }, title: p.full_name, subtitle: p.referral_code, meta: [p.email || ""] }),
      },
      { label: "Kontak", render: (p) => adminStack(waNumber(p.phone_number), p.city_name) },
      { label: "Showroom", render: (p) => adminStack(`${p.showrooms_registered} mendaftar`, `${p.showrooms_paid} sudah bayar`) },
      { label: "Komisi", render: (p) => adminStack(formatCurrency(p.commission?.total), `Belum ditransfer ${formatCurrency(p.commission?.ready)}`, { strong: true }) },
      { label: "Status", render: (p) => adminPill(p.status === "active" ? "Aktif" : "Nonaktif", p.status === "active" ? "success" : "neutral") },
      {
        label: "Aksi",
        actions: true,
        render: (p) => adminActions([
          adminAction({ id: `admptr_partner_detail_button_${p.id}`, label: "Detail", icon: "eye", variant: "netral", onClick: () => actions.openPartner(p) }),
          adminAction({
            id: `admptr_partner_status_button_${p.id}`,
            label: state.togglingId === p.id ? "Memproses..." : (p.status === "active" ? "Nonaktifkan" : "Aktifkan"),
            icon: p.status === "active" ? "lock" : "unlock",
            variant: p.status === "active" ? "tidak" : "ya",
            disabled: state.togglingId !== null,
            onClick: () => actions.toggleStatus(p),
          }),
        ]),
      },
    ],
    emptyTitle: state.filters.search || state.filters.status ? "Tidak ada Mitra yang cocok" : "Belum ada Mitra",
    emptyText: state.filters.search || state.filters.status ? "Ubah kata kunci atau status, lalu tekan Terapkan." : "Mitra mendaftar sendiri lewat halaman Mitra Carlynk dengan akun Google.",
    emptyIcon: "users",
    pager: pagerFor(partners, state, actions, "Mitra"),
  });
  return [stats, filter, list];
}

function openPartnerDetail(partner) {
  const body = document.createElement("div");
  body.id = "admptr_detail";
  body.className = "grid gap-4";
  body.append(adminMessage({ text: "Memuat detail Mitra...", tone: "info" }));
  let open = true;
  openModal(body, {
    key: `admptr-detail-${partner.id}`,
    title: partner.full_name,
    size: "lg",
    panelId: "admptr_detail_modal",
    onClose: () => { open = false; },
  });

  adminPartnerService.partner(partner.id).then((detail) => {
    if (!open || !detail) return;
    body.replaceChildren(...partnerDetailSections(detail));
  }).catch((error) => {
    if (!open) return;
    body.replaceChildren(adminMessage({ id: "admptr_detail_error", text: apiErrorMessage(error, "Detail Mitra belum bisa dimuat."), tone: "danger" }));
  });
}

function partnerDetailSections(detail) {
  const facts = factGrid("admptr_detail_facts", [
    ["Nama lengkap", detail.full_name],
    ["Kode Mitra", detail.referral_code || "-"],
    ["Link Mitra", detail.referral_code ? partnerReferralLink(detail.referral_code, { host: hostForRole("default") }) : "-"],
    ["Email akun", detail.email || "-"],
    ["WhatsApp", waNumber(detail.phone_number)],
    ["Kota", detail.city_name || "-"],
    // Daftar Mitra tidak meminta rekening: kosong sampai diisi Mitra di Profil.
    ["Rekening", detail.has_bank_account === false ? "Belum diisi" : `${detail.bank_name} ${detail.bank_account_number}`],
    ["Atas nama", detail.bank_account_name || "-"],
    ["Status", detail.status === "active" ? "Aktif" : "Nonaktif"],
    ["Klik link", String(detail.total_clicks ?? 0)],
    ["Terdaftar", serverDateTime(detail.created_at)],
  ]);

  const showrooms = miniList("admptr_detail_showrooms", "Showroom yang dibawa", detail.showrooms, (s) => [
    s.name,
    [s.city_name, `daftar ${serverDateTime(s.registered_at)}`].filter(Boolean).join(" · "),
    s.payment_status === "paid" ? `Sudah bayar${s.commission_amount ? ` · komisi ${formatCurrency(s.commission_amount)}` : ""}` : "Belum bayar",
  ], "Belum ada showroom yang mendaftar lewat link Mitra ini.");

  const commissions = miniList("admptr_detail_commissions", "Komisi", detail.commissions, (c) => [
    `${c.showroom_name || "Showroom"} · ${formatCurrency(c.commission_amount)}`,
    `${planLabel(c)} · ${serverDateTime(c.accrued_at)}`,
    c.status === "paid_out" ? "Sudah ditransfer" : "Belum ditransfer",
  ], "Belum ada komisi.");

  const payouts = miniList("admptr_detail_payouts", "Transfer", detail.payouts, (p) => [
    `${formatCurrency(p.amount)} · ${serverDateTime(p.transferred_at)}`,
    `${p.bank_name} ${p.bank_account_number} a.n. ${p.bank_account_name}`,
    proofLink(p.proof_url, `admptr_detail_payout_proof_${p.id}`),
  ], "Belum ada transfer.");

  return [facts, showrooms, commissions, payouts];
}

/* ---------- Komisi ---------- */

function commissionsTab(state, actions) {
  const commissions = Array.isArray(state.data) ? state.data : [];
  const accrued = commissions.filter((c) => c.status === "accrued");
  const stats = AdminStats({
    id: "admptr_commission_stats",
    loading: state.loading,
    items: [
      { id: "admptr_stat_commission_total", label: "Jumlah komisi", value: formatCurrency(sum(commissions, (c) => c.commission_amount)), hint: `${commissions.length} komisi`, icon: "commission", tone: "brand" },
      { id: "admptr_stat_commission_ready", label: "Belum ditransfer", value: formatCurrency(sum(accrued, (c) => c.commission_amount)), hint: `${accrued.length} komisi`, icon: "clock", tone: "amber" },
      { id: "admptr_stat_commission_paid", label: "Sudah ditransfer", value: formatCurrency(sum(commissions, (c) => (c.status === "paid_out" ? c.commission_amount : 0))), icon: "circleCheck", tone: "green" },
    ],
  });
  const filter = AdminFilterBar({
    id: "admptr_commission_filter",
    search: { id: "admptr_commission_search", name: "search", value: state.filters.search, placeholder: "Cari Mitra, kode, atau showroom" },
    selects: [{
      id: "admptr_commission_status", name: "status", label: "Status komisi", value: state.filters.status,
      options: [{ value: "", label: "Semua status" }, { value: "accrued", label: "Belum ditransfer" }, { value: "paid_out", label: "Sudah ditransfer" }],
    }],
    applyId: "admptr_commission_apply",
    resetId: "admptr_commission_reset",
    onApply: actions.applyFilters,
  });
  const list = AdminList({
    id: "admptr_commission_list",
    title: "Semua komisi Mitra",
    subtitle: "Komisi tercatat sekali, saat showroom bawaan Mitra membayar paket pertamanya.",
    count: `${commissions.length} komisi`,
    loading: state.loading,
    rows: pageRows(commissions, state),
    rowId: (c) => `admptr_commission_${c.id}`,
    template: "minmax(0, 1.4fr) minmax(0, 1.1fr) minmax(0, 1.2fr) minmax(0, 0.9fr) minmax(0, 0.8fr)",
    columns: [
      { label: "Showroom", render: (c) => adminMain({ lead: { icon: "showroom" }, title: c.showroom_name || "Showroom terhapus", subtitle: planLabel(c) }) },
      { label: "Mitra", render: (c) => adminStack(c.partner_name || "-", c.partner_referral_code || "") },
      { label: "Komisi", render: (c) => adminStack(formatCurrency(c.commission_amount), ruleLabel(c), { strong: true }) },
      { label: "Tanggal", render: (c) => serverDateTime(c.accrued_at) },
      { label: "Status", render: (c) => adminPill(c.status === "paid_out" ? "Sudah ditransfer" : "Belum ditransfer", c.status === "paid_out" ? "success" : "warning") },
    ],
    emptyTitle: state.filters.search || state.filters.status ? "Tidak ada komisi yang cocok" : "Belum ada komisi",
    emptyText: state.filters.search || state.filters.status ? "Ubah kata kunci atau status, lalu tekan Terapkan." : "Komisi muncul saat showroom bawaan Mitra membayar paket pertamanya.",
    emptyIcon: "commission",
    pager: pagerFor(commissions, state, actions, "komisi"),
  });
  return [stats, filter, list];
}

/* ---------- Pencairan ---------- */

function payoutsTab(state, actions) {
  const pending = state.data?.pending ?? null;
  const history = state.data?.history ?? [];
  const ready = pending?.ready ?? [];
  const below = pending?.below_minimum ?? [];
  const nodes = [];

  if (pending) {
    nodes.push(adminMessage({
      id: "admptr_payout_period",
      tone: "info",
      text: `Pencairan memuat komisi yang tercatat sampai ${longDate(pending.period_end)} pukul 23.59 WIB, minimal ${formatCurrency(pending.minimum)} per Mitra. Yang belum mencapai minimum ikut pencairan Senin berikutnya.`,
    }));
  }
  nodes.push(AdminStats({
    id: "admptr_payout_stats",
    loading: state.loading,
    items: [
      { id: "admptr_stat_payout_count", label: "Mitra siap ditransfer", value: ready.length, icon: "users", tone: "brand" },
      { id: "admptr_stat_payout_amount", label: "Jumlah yang ditransfer", value: formatCurrency(sum(ready, (r) => r.amount)), icon: "money", tone: "green" },
      { id: "admptr_stat_payout_below", label: "Belum mencapai minimum", value: below.length, hint: formatCurrency(sum(below, (r) => r.amount)), icon: "clock", tone: "amber" },
    ],
  }));

  nodes.push(AdminList({
    id: "admptr_payout_ready_list",
    title: "Siap ditransfer",
    subtitle: "Transfer ke rekening Mitra lewat bank, lalu tekan Sudah ditransfer dan unggah buktinya.",
    count: `${ready.length} Mitra`,
    loading: state.loading,
    rows: ready,
    rowId: (r) => `admptr_payout_ready_${r.partner_id}`,
    template: "minmax(0, 1.3fr) minmax(0, 1.5fr) minmax(0, 1fr) 12rem",
    columns: [
      { label: "Mitra", render: (r) => adminMain({ lead: { initials: adminInitials(r.full_name) }, title: r.full_name, subtitle: r.referral_code, meta: [r.status === "inactive" ? "Mitra nonaktif" : ""] }) },
      { label: "Rekening tujuan", render: (r) => adminStack(`${r.bank_name} ${r.bank_account_number}`, `a.n. ${r.bank_account_name}`, { strong: true }) },
      { label: "Jumlah", render: (r) => adminStack(formatCurrency(r.amount), `${r.ledger_count} komisi`, { strong: true }) },
      {
        label: "Aksi",
        actions: true,
        render: (r) => adminActions([
          adminAction({ id: `admptr_payout_button_${r.partner_id}`, label: "Sudah ditransfer", icon: "circleCheck", variant: "ya", onClick: () => actions.openPayout(r, pending) }),
        ]),
      },
    ],
    emptyTitle: "Tidak ada yang perlu ditransfer",
    emptyText: "Belum ada Mitra dengan komisi minimal Rp50.000 sampai hari Minggu kemarin.",
    emptyIcon: "money",
  }));

  // Daftar Mitra tidak meminta rekening: komisinya menunggu sampai Mitra
  // mengisi rekening di Profil, lalu ikut pencairan berikutnya.
  const noBank = pending?.missing_bank_account ?? [];
  if (noBank.length) {
    nodes.push(AdminList({
      id: "admptr_payout_no_bank_list",
      title: "Rekening belum diisi",
      subtitle: "Komisi sudah mencapai minimum, tetapi Mitra belum mengisi rekening di Profil. Hubungi Mitra lewat WhatsApp.",
      count: `${noBank.length} Mitra`,
      rows: noBank,
      rowId: (r) => `admptr_payout_no_bank_${r.partner_id}`,
      template: "minmax(0, 1.5fr) minmax(0, 1fr) minmax(0, 1fr)",
      columns: [
        { label: "Mitra", render: (r) => adminStack(r.full_name, r.referral_code) },
        { label: "WhatsApp", render: (r) => adminStack(waNumber(r.phone_number), r.email || "") },
        { label: "Komisi", render: (r) => adminStack(formatCurrency(r.amount), `${r.ledger_count} komisi`) },
      ],
    }));
  }

  if (below.length) {
    nodes.push(AdminList({
      id: "admptr_payout_below_list",
      title: "Belum mencapai minimum",
      subtitle: "Komisi ini disimpan dan ditambahkan ke pencairan berikutnya.",
      count: `${below.length} Mitra`,
      rows: below,
      rowId: (r) => `admptr_payout_below_${r.partner_id}`,
      template: "minmax(0, 1.5fr) minmax(0, 1fr)",
      columns: [
        { label: "Mitra", render: (r) => adminStack(r.full_name, r.referral_code) },
        { label: "Komisi", render: (r) => adminStack(formatCurrency(r.amount), `${r.ledger_count} komisi`) },
      ],
    }));
  }

  nodes.push(AdminList({
    id: "admptr_payout_history_list",
    title: "Riwayat transfer",
    count: `${history.length} transfer`,
    loading: state.loading,
    rows: pageRows(history, state),
    rowId: (p) => `admptr_payout_history_${p.id}`,
    template: "minmax(0, 0.9fr) minmax(0, 1.2fr) minmax(0, 0.9fr) minmax(0, 1.4fr) 9rem",
    columns: [
      { label: "Tanggal", render: (p) => adminStack(serverDateTime(p.transferred_at), p.transferred_by_name ? `oleh ${p.transferred_by_name}` : "") },
      { label: "Mitra", render: (p) => adminStack(p.partner_name || "-", p.partner_referral_code || "") },
      { label: "Jumlah", render: (p) => adminStack(formatCurrency(p.amount), `${p.ledger_count} komisi`, { strong: true }) },
      { label: "Rekening", render: (p) => adminStack(`${p.bank_name} ${p.bank_account_number}`, [`a.n. ${p.bank_account_name}`, p.note ? `Catatan: ${p.note}` : ""].filter(Boolean).join(" · ")) },
      { label: "Bukti", actions: true, render: (p) => proofLink(p.proof_url, `admptr_payout_proof_${p.id}`) },
    ],
    emptyTitle: "Belum ada transfer",
    emptyText: "Transfer yang sudah ditandai tampil di sini bersama buktinya.",
    emptyIcon: "history",
    pager: pagerFor(history, state, actions, "transfer"),
  }));
  return nodes;
}

function openPayoutModal(candidate, pending, onDone) {
  let proof = null;
  let submitting = false;

  const body = document.createElement("form");
  body.id = "admptr_payout_form";
  body.className = "grid gap-4";
  body.noValidate = true;

  const summary = factGrid("admptr_payout_summary", [
    ["Mitra", `${candidate.full_name} (${candidate.referral_code})`],
    ["Jumlah transfer", formatCurrency(candidate.amount)],
    ["Rekening tujuan", `${candidate.bank_name} ${candidate.bank_account_number}`],
    ["Atas nama", candidate.bank_account_name],
    ["Komisi sampai", `${longDate(pending?.period_end)}, 23.59 WIB`],
    ["Jumlah komisi", `${candidate.ledger_count} komisi`],
  ]);

  const error = document.createElement("p");
  error.id = "admptr_payout_error";
  error.className = "adu-msg is-danger";
  error.hidden = true;
  const showError = (message) => {
    error.textContent = message;
    error.hidden = !message;
  };

  const picker = ProofFilePicker({
    id: "admptr_payout_proof_input",
    label: "Bukti transfer",
    onFile: (file, message) => {
      proof = file;
      showError(message || "");
    },
  });

  const noteWrap = document.createElement("label");
  noteWrap.className = "grid gap-1 text-xs font-semibold text-gray-700";
  noteWrap.textContent = "Catatan untuk Mitra (boleh kosong)";
  const note = document.createElement("textarea");
  note.id = "admptr_payout_note_input";
  note.name = "note";
  note.rows = 2;
  note.maxLength = 255;
  note.placeholder = "Mis. nomor referensi transfer";
  note.className = "min-h-16 w-full rounded-[var(--pb-radius-xl)] border border-[var(--pb-form-border)] bg-white px-3 py-2 text-sm font-normal text-[var(--pb-text)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  noteWrap.append(note);

  const hint = document.createElement("p");
  hint.className = "text-xs leading-relaxed text-gray-500";
  hint.textContent = "Setelah disimpan, komisi ini tercatat sudah ditransfer dan Mitra mendapat notifikasi serta email bersama buktinya.";

  const cancel = Button({ id: "admptr_payout_cancel_button", label: "Batal", variant: "tidak", onClick: () => closeModal() });
  cancel.type = "button";
  const submit = Button({ id: "admptr_payout_submit_button", label: "Simpan transfer", variant: "ya" });
  submit.type = "submit";
  const buttons = document.createElement("div");
  buttons.className = "flex flex-wrap justify-end gap-2";
  buttons.append(cancel, submit);

  body.append(summary, picker, noteWrap, error, hint, buttons);
  body.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitting) return;
    if (!proof) {
      showError("Unggah bukti transfer dulu.");
      return;
    }
    submitting = true;
    submit.disabled = true;
    cancel.disabled = true;
    submit.textContent = "Menyimpan...";
    showError("");
    try {
      await adminPartnerService.createPayout({ partnerId: candidate.partner_id, expectedAmount: candidate.amount, proof, note: note.value.trim() });
      closeModal();
      showToast(`Transfer ${formatCurrency(candidate.amount)} untuk ${candidate.full_name} tercatat. Mitra mendapat notifikasi dan email.`, { type: "success" });
      onDone?.();
    } catch (failure) {
      submitting = false;
      submit.disabled = false;
      cancel.disabled = false;
      submit.textContent = "Simpan transfer";
      showError(apiErrorMessage(failure, "Transfer belum tercatat. Coba lagi."));
    }
  });

  openModal(body, {
    key: `admptr-payout-${candidate.partner_id}`,
    title: "Tandai sudah ditransfer",
    description: "Pastikan uangnya sudah masuk ke rekening di bawah ini sebelum menyimpan.",
    footer: null,
    panelId: "admptr_payout_modal",
  });
}

/* ---------- Bagian kecil ---------- */

function factGrid(id, rows) {
  const grid = document.createElement("dl");
  grid.id = id;
  grid.className = "grid gap-2 sm:grid-cols-2";
  rows.forEach(([label, value]) => {
    const item = document.createElement("div");
    item.className = "grid gap-0.5 rounded-2xl border border-[var(--pb-card-border)] bg-white px-3 py-2.5";
    const term = document.createElement("dt");
    term.className = "text-xs text-gray-500";
    term.textContent = label;
    const detail = document.createElement("dd");
    detail.className = "text-sm font-semibold text-gray-900 [overflow-wrap:anywhere]";
    detail.textContent = value ?? "-";
    item.append(term, detail);
    grid.append(item);
  });
  return grid;
}

function miniList(id, title, items = [], describe, emptyText) {
  const section = document.createElement("section");
  section.id = id;
  section.className = "grid gap-2";
  const heading = document.createElement("h3");
  heading.className = "text-sm font-black text-gray-900";
  heading.textContent = `${title} (${items.length})`;
  section.append(heading);
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "text-xs text-gray-500";
    empty.textContent = emptyText;
    section.append(empty);
    return section;
  }
  const list = document.createElement("ul");
  list.className = "grid divide-y divide-[var(--pb-card-border)] rounded-2xl border border-[var(--pb-card-border)] bg-white";
  items.forEach((item, index) => {
    const [main, sub, tail] = describe(item);
    const row = document.createElement("li");
    row.id = `${id}_${index}`;
    row.className = "flex min-w-0 flex-wrap items-center justify-between gap-2 px-3 py-2.5";
    const copy = document.createElement("div");
    copy.className = "grid min-w-0 gap-0.5";
    const strong = document.createElement("p");
    strong.className = "text-sm font-semibold text-gray-900 [overflow-wrap:anywhere]";
    strong.textContent = main;
    const small = document.createElement("p");
    small.className = "text-xs text-gray-500 [overflow-wrap:anywhere]";
    small.textContent = sub;
    copy.append(strong, small);
    row.append(copy);
    if (tail instanceof Node) {
      row.append(tail);
    } else if (tail) {
      const badge = document.createElement("span");
      badge.className = "text-xs font-semibold text-gray-600";
      badge.textContent = tail;
      row.append(badge);
    }
    list.append(row);
  });
  section.append(list);
  return section;
}

function proofLink(href, id) {
  const link = document.createElement("a");
  link.id = id;
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener";
  link.className = "adu-linkbtn";
  link.append(createIcon("eye"));
  const label = document.createElement("span");
  label.textContent = "Lihat bukti";
  link.append(label);
  return link;
}

function pageRows(items, state) {
  const size = Math.max(1, Number(state.pageSize) || PAGE_SIZE);
  const pages = Math.max(1, Math.ceil(items.length / size));
  const page = Math.min(Math.max(1, Number(state.page) || 1), pages);
  return items.slice((page - 1) * size, page * size);
}

function pagerFor(items, state, actions, itemLabel) {
  if (items.length <= PAGE_SIZE) return null;
  return adminPagerFor("admptr", {
    page: state.page,
    perPage: state.pageSize,
    totalItems: items.length,
    itemLabel,
    onPageChange: actions.changePage,
    onPerPageChange: actions.changePageSize,
  });
}

function planLabel(c) {
  return c.plan_name ? `Paket ${c.plan_name}${c.plan_billing_period ? ` ${c.plan_billing_period}` : ""}` : "Paket";
}

function ruleLabel(c) {
  return c.commission_type === "percent"
    ? `${String(c.commission_value).replace(".", ",")}% dari ${formatCurrency(c.base_amount)}`
    : `Komisi tetap dari ${formatCurrency(c.base_amount)}`;
}

function waNumber(value) {
  const digits = String(value ?? "").replace(/\D/g, "");
  return digits.startsWith("62") ? `0${digits.slice(2)}` : (digits || "-");
}

function serverDateTime(value) {
  const date = parseServerDateTime(value);
  return date ? formatDate(date) : "-";
}

/** "2026-12-27" -> "Minggu, 27 Desember 2026". */
function longDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value ?? ""));
  if (!match) return "-";
  const day = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))).getUTCDay();
  return `${DAYS[day]}, ${Number(match[3])} ${MONTHS[Number(match[2]) - 1]} ${match[1]}`;
}

function sum(items, pick) {
  return items.reduce((total, item) => total + (Number(pick(item)) || 0), 0);
}
