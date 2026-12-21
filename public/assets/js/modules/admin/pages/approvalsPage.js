import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { Button } from "../../../ui/primitives/button.js";
import { openModal, closeModal } from "../../../ui/primitives/modal.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { adminSessionService } from "../services/adminSessionService.js";
import { adminApprovalQueueService } from "../services/adminApprovalQueueService.js";
import { showroomsResource } from "../../../resources/showroomsResource.js";
import { AdminApprovalFilterBar } from "../components/adminApprovalFilterBar.js";
import { AdminApprovalQueueList } from "../components/adminApprovalQueueList.js";
import { AdminApprovalDetailPanel } from "../components/adminApprovalDetailPanel.js";
import { ensureApprovalsStyle } from "../components/adminApprovalsStyle.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";

export function AdminApprovalsPage() {
  let root = null;
  let unsubscribe = null;
  let currentContext = null;
  const state = {
    approvingUserId: null,
    confirmingPaymentUserId: null,
    reviewingUserId: null,
    closingReview: false,
    query: createApprovalsQuery(),
    error: "",
  };

  const rerender = () => render(root, currentContext, state, actions);

  const actions = {
    applyFilters(nextFilters) {
      state.error = "";
      state.query = {
        ...state.query,
        ...nextFilters,
        page: 1,
        pageSize: state.query.pageSize,
        userId: "",
      };
      syncApprovalsUrl(state.query);
      rerender();
    },
    review(user) {
      state.error = "";
      state.closingReview = false;
      state.reviewingUserId = user.id;
      state.query = {
        ...state.query,
        userId: String(user.id),
      };
      syncApprovalsUrl(state.query);
      rerender();
      hydrateApprovalDetail(user.id);
    },
    changePage(nextPage) {
      state.error = "";
      state.query = {
        ...state.query,
        page: nextPage,
      };
      syncApprovalsUrl(state.query);
      rerender();
    },
    changePerPage(nextPerPage) {
      state.error = "";
      state.query = {
        ...state.query,
        page: 1,
        pageSize: nextPerPage,
        userId: "",
      };
      syncApprovalsUrl(state.query);
      rerender();
    },
    async approve(user) {
      state.approvingUserId = user.id;
      state.error = "";
      rerender();

      try {
        const result = await adminSessionService.approveUsers([user.id]);

        if (result.blocked.length > 0) {
          state.error = result.blocked[0]?.reason || "Approval belum bisa diproses.";
          showToast(state.error, { type: "error" });
        } else {
          showToast(`Approval selesai untuk ${result.approvedCount} user.`, { type: "success" });
          await refreshWorkingState();
          syncSelectionAfterApproval(user);
        }
      } catch (error) {
        state.error = error.message || "Approval user gagal diproses.";
        showToast(state.error, { type: "error" });
      } finally {
        state.approvingUserId = null;
        rerender();
      }
    },
    async confirmPayment(user) {
      const showroomId = user?.showroom?.id;
      if (!showroomId) {
        return;
      }

      state.confirmingPaymentUserId = user.id;
      state.error = "";
      rerender();

      try {
        await showroomsResource.confirmSubscriptionPayment(showroomId);
        showToast("Pembayaran paket berhasil dikonfirmasi.", { type: "success" });
        await refreshWorkingState();
      } catch (error) {
        state.error = error.message || "Gagal mengonfirmasi pembayaran.";
        showToast(state.error, { type: "error" });
      } finally {
        state.confirmingPaymentUserId = null;
        rerender();
      }
    },
    async rejectPayment(user) {
      const showroomId = user?.showroom?.id;
      if (!showroomId) {
        return;
      }

      const reason = window.prompt("Alasan penolakan bukti transfer (minimal 5 karakter)", "");
      if (reason === null) {
        return;
      }

      state.confirmingPaymentUserId = user.id;
      state.error = "";
      rerender();

      try {
        await showroomsResource.rejectSubscriptionPayment(showroomId, reason);
        showToast("Bukti transfer ditolak.", { type: "success" });
        await refreshWorkingState();
      } catch (error) {
        state.error = error.message || "Gagal menolak bukti transfer.";
        showToast(state.error, { type: "error" });
      } finally {
        state.confirmingPaymentUserId = null;
        rerender();
      }
    },
    closeReview() {
      state.reviewingUserId = null;
      state.closingReview = true;
      state.query = {
        ...state.query,
        userId: "",
      };
      rerender();
      syncApprovalsUrl(state.query);
    },
  };

  return createPageLifecycle({
    bootstrap(context) {
      currentContext = context;
      state.approvingUserId = null;
      state.reviewingUserId = null;
      state.closingReview = false;
      state.query = createApprovalsQuery(context?.query);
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
      // Data awal baru selesai dimuat. Apa yang sudah dilakukan admin sejak
      // halaman tampil (membuka pratinjau, menyaring, pindah halaman) tetap
      // dipakai: dulu state dikembalikan ke URL awal di sini, sehingga modal
      // yang dibuka sebelum data selesai dimuat langsung tertutup lagi.
      // Query awal sudah dibaca di bootstrap.
      rerender();
      if (state.query.userId) {
        hydrateApprovalDetail(state.query.userId);
      }
    },
    bindEvents(context) {
      currentContext = context;
      unsubscribe = appStore.subscribe(() => rerender());
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
      closeModal({ notify: false });
    },
  });

  async function refreshWorkingState() {
    const selectedUserId = state.query.userId ?? "";
    const [pendingUsers, detail] = await Promise.all([
      adminSessionService.pendingUsers({ limit: 100 }),
      selectedUserId ? adminSessionService.userDetail(selectedUserId).catch(() => null) : Promise.resolve(null),
    ]);

    appStore.patchState("working.adminApprovals.pendingUsers", {
      data: pendingUsers,
      hydratedAt: Date.now(),
    }, "admin-approvals:refresh-pending");
    appStore.patchState("working.adminApprovals.detail", {
      data: detail,
      hydratedAt: Date.now(),
    }, "admin-approvals:refresh-detail");
    appStore.patchState("snapshot.admin.pendingUsers", {
      ...(appStore.get("snapshot.admin.pendingUsers", {}) ?? {}),
      data: pendingUsers,
    }, "admin-approvals:sync-snapshot");
  }

  function syncSelectionAfterApproval(user) {
    if (Number(state.query.userId ?? 0) !== Number(user?.id ?? 0)) {
      return;
    }

    // Modal ditutup tanpa onClose, jadi tanda "sedang membuka" dilepas di
    // sini; kalau tidak, semua tombol Approve di daftar tetap nonaktif.
    state.reviewingUserId = null;
    state.query = {
      ...state.query,
      userId: "",
    };
    syncApprovalsUrl(state.query);
    rerender();
  }
}

function render(root, context, state, actions) {
  if (!root || !context) {
    return;
  }

  const filters = {
    ...state.query,
  };

  const workingPendingPayload = appStore.get("working.adminApprovals.pendingUsers.data", null);
  const snapshotPendingPayload = appStore.get("snapshot.admin.pendingUsers.data", null);
  const pendingPayload = workingPendingPayload ?? snapshotPendingPayload ?? { users: [], meta: {} };
  const pendingHydratedAt = appStore.get("working.adminApprovals.pendingUsers.hydratedAt", 0) ?? 0;
  const detail = appStore.get("working.adminApprovals.detail.data", null);
  const detailHydratedAt = appStore.get("working.adminApprovals.detail.hydratedAt", 0) ?? 0;
  const hasPendingSource = Boolean(workingPendingPayload || snapshotPendingPayload);
  const users = pendingPayload.users ?? [];
  const filteredUsers = adminApprovalQueueService.filterUsers(users, filters);
  const counts = adminApprovalQueueService.counts(users);
  const currentPage = Math.max(1, Number(filters.page || 1));
  const currentPageSize = Math.max(1, Number(filters.pageSize || 10));
  const totalItems = filteredUsers.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / currentPageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = (safePage - 1) * currentPageSize;
  const pagedUsers = filteredUsers.slice(pageStart, pageStart + currentPageSize);
  const hasRequestedUser = Boolean(filters.userId);
  const selectedUser = adminApprovalQueueService.resolveSelectedUser({
    detail,
    users,
    userId: filters.userId,
  });
  const canRenderReviewModal = Boolean(selectedUser) || Boolean(detailHydratedAt);
  const shouldOpenReviewModal = hasRequestedUser && !state.closingReview && canRenderReviewModal;

  ensureApprovalsStyle();
  const layout = document.createElement("section");
  layout.id = "adpv_page_section";
  layout.className = "adpv";

  const userManagementButton = Button({
    label: "User management",
    variant: "netral",
    onClick: () => context.router?.navigate(filters.userId
      ? `/admin/users?status=pending_approval&user_id=${encodeURIComponent(filters.userId)}`
      : "/admin/users?status=pending_approval"),
    designHook: "shared.button.secondary",
  });
  userManagementButton.id = "adpv_user_management_button";
  userManagementButton.prepend(createIcon("user", { className: "h-4 w-4" }));

  const loadingQueue = !pendingHydratedAt && !hasPendingSource;
  layout.append(
    approvalsHeader({ action: userManagementButton }),
    approvalsSummary(counts, loadingQueue),
    applyDesignHook(AdminApprovalFilterBar({
      filters,
      onSubmit: (nextFilters) => actions.applyFilters(nextFilters),
    }), "admin.approvals.filters"),
  );

  if (state.error) {
    const error = document.createElement("div");
    error.id = "adpv_error_message";
    error.className = "adpv-msg";
    error.setAttribute("role", "alert");
    error.textContent = state.error;
    layout.append(error);
  }

  if (loadingQueue) {
    layout.append(AdminApprovalQueueList({ loading: true }));
  } else {
    layout.append(applyDesignHook(AdminApprovalQueueList({
      users: pagedUsers,
      page: safePage,
      perPage: currentPageSize,
      totalItems,
      sourceTotal: users.length,
      selectedUserId: filters.userId,
      approvingUserId: state.approvingUserId,
      reviewingUserId: state.reviewingUserId,
      onReview: (user) => actions.review(user),
      onPageChange: (nextPage) => actions.changePage(nextPage),
      onPerPageChange: (nextPerPage) => actions.changePerPage(nextPerPage),
    }), "admin.approvals.list"));
  }

  root.replaceChildren(layout);

  if (shouldOpenReviewModal) {
    openModal(applyDesignHook(AdminApprovalDetailPanel({
      user: selectedUser,
      isHydrating: Boolean(hasRequestedUser && !detailHydratedAt && !selectedUser),
      hasRequestedUser,
      approvingUserId: state.approvingUserId,
      confirmingPaymentUserId: state.confirmingPaymentUserId,
      onApprove: (user) => actions.approve(user),
      onConfirmPayment: (user) => actions.confirmPayment(user),
      onRejectPayment: (user) => actions.rejectPayment(user),
      onOpenUserManagement: (user) => context.router?.navigate(`/admin/users?status=pending_approval&user_id=${encodeURIComponent(user.id)}`),
    }), "admin.approvals.detail"), {
      key: `adpv-review-${filters.userId}`,
      title: "Periksa sebelum approve",
      description: "Pastikan data akun dan showroom sudah benar.",
      size: "lg",
      footer: null,
      panelId: "adpv_review_modal_section",
      headerId: "adpv_review_modal_header_section",
      bodyId: "adpv_review_modal_body_section",
      closeButtonId: "adpv_review_modal_close_button",
      onClose: () => actions.closeReview(),
    });
  } else {
    if (!hasRequestedUser) {
      state.closingReview = false;
    }
    closeModal({ notify: false });
  }
}

/** Judul halaman: nama menu, satu kalimat, dan tombol ke User management. */
function approvalsHeader({ action }) {
  const header = document.createElement("header");
  header.id = "adpv_hero_section";
  header.className = "adpv-head";
  const copy = document.createElement("div");
  copy.append(
    textNode("h1", "adpv-title", "Approval Queue"),
    textNode("p", "adpv-sub", "Akun baru menunggu diperiksa. Tekan Approve untuk melihat datanya sebelum disetujui."),
  );
  header.append(copy, action);
  return header;
}

/** Ringkasan antrean: angka yang sama dengan pilihan saringan Status. */
function approvalsSummary(counts, loading) {
  const list = document.createElement("dl");
  list.id = "adpv_summary_section";
  list.className = "adpv-stats";
  [
    { id: "adpv_summary_total", tone: "total", icon: "clipboard", label: "Dalam antrean", value: counts.total },
    { id: "adpv_summary_pending_approval", tone: "approval", icon: "clock", label: "Menunggu approval", value: counts.pendingApproval },
    { id: "adpv_summary_pending_account", tone: "account", icon: "lock", label: "Akun belum aktif", value: counts.pendingAccount },
    { id: "adpv_summary_showroom", tone: "showroom", icon: "showroom", label: "Showroom", value: counts.sellers },
  ].forEach((item) => {
    const stat = document.createElement("div");
    stat.id = item.id;
    stat.className = "adpv-stat";
    stat.dataset.tone = item.tone;
    // Ikon di dalam <dt>: <dl> hanya boleh berisi dt/dd per baris.
    const label = textNode("dt", "adpv-stat-label", "");
    const badge = textNode("span", "adpv-stat-icon", "");
    badge.setAttribute("aria-hidden", "true");
    badge.append(createIcon(item.icon));
    const mark = textNode("span", "adpv-stat-mark", "");
    mark.setAttribute("aria-hidden", "true");
    mark.append(createIcon(item.icon));
    label.append(badge, textNode("span", "", item.label), mark);
    stat.append(label, textNode("dd", "adpv-stat-value", loading ? "–" : Number(item.value || 0).toLocaleString("id-ID")));
    list.append(stat);
  });
  return list;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text;
  return node;
}

function buildApprovalsPath({ keyword = "", role = "", approvalState = "", userId = "", page = "", pageSize = "" } = {}) {
  const params = new URLSearchParams();

  if (keyword) {
    params.set("keyword", keyword);
  }

  if (role) {
    params.set("role", role);
  }

  if (approvalState) {
    params.set("approval_state", approvalState);
  }

  if (userId) {
    params.set("user_id", String(userId));
  }

  if (page && Number(page) > 1) {
    params.set("page", String(page));
  }

  if (pageSize && Number(pageSize) > 0) {
    params.set("page_size", String(pageSize));
  }

  const query = params.toString();
  return query ? `/admin/approvals?${query}` : "/admin/approvals";
}

function createApprovalsQuery(query = {}) {
  return {
    keyword: query.keyword ?? "",
    role: query.role ?? "",
    approvalState: query.approval_state ?? "",
    page: Math.max(1, Number(query.page || 1)),
    pageSize: Math.max(1, Number(query.page_size || 10)),
    userId: query.user_id ?? "",
  };
}

function syncApprovalsUrl(query) {
  const target = new URL(buildApprovalsPath(query), window.location.origin);
  window.history.replaceState(window.history.state, "", target);
}

// User terakhir yang detailnya diminta. Jawaban untuk user sebelumnya yang
// datang terlambat tidak boleh menimpa detail user yang sedang dibuka.
let requestedDetailId = 0;

async function hydrateApprovalDetail(userId) {
  const targetId = Number(userId);
  if (!targetId) {
    return;
  }

  const currentDetail = appStore.get("working.adminApprovals.detail.data", null);
  if ((currentDetail && Number(currentDetail.id) === targetId) || requestedDetailId === targetId) {
    return;
  }

  requestedDetailId = targetId;
  appStore.patchState("working.adminApprovals.detail", {
    data: null,
    hydratedAt: 0,
  }, "admin-approvals:detail-loading");

  const detail = await adminSessionService.userDetail(targetId).catch(() => null);
  if (requestedDetailId !== targetId) {
    return;
  }
  requestedDetailId = 0;
  appStore.patchState("working.adminApprovals.detail", {
    data: detail,
    hydratedAt: Date.now(),
  }, "admin-approvals:detail-hydrated");
}
