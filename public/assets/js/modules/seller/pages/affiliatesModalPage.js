import { createPageLifecycle } from "../../../core/lifecycle.js";
import { accountNumberError, phoneNumberError } from "../../../utils/contactNumber.js";
import { BANK_ACCOUNT_NAME_MAX, bankSelectOptions } from "../../../utils/bankOptions.js";
import { bankAccountLine } from "../../../utils/bankAccountLine.js";
import { bankLogo } from "../../../ui/primitives/bankLogo.js";
import { SearchableSelect } from "../../../ui/primitives/searchableSelect.js";
import { appStore } from "../../../state/store.js";
import { writePreloadSnapshot } from "../../../state/sync/sharedMutationSync.js";
import { menuTitleNode } from "../state/sellerMenuLabels.js";
import { Button } from "../../../ui/primitives/button.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { Skeleton } from "../../../ui/primitives/skeleton.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { apiErrorMessage } from "../../../utils/apiErrorMessage.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { formatDate } from "../../../utils/formatDate.js";
import { normalizeMarketingLimit } from "../../../utils/marketingLimit.js";
import { sellerState } from "../state/sellerState.js";
import { sellerAffiliateService } from "../services/sellerAffiliateService.js";
import { ShowroomPill, ShowroomSectionCard, ensureShowroomPageStyle } from "../components/sellerShowroomView.js";
import { ensureSellerMarketingStyle } from "../components/sellerMarketingStyle.js";
import { markLongStatValue } from "../components/sellerStatTiles.js";
import { SellerAffiliateApplicationsOpenTile, SellerAffiliateApplicationsSection, disposeSellerAffiliateApplications } from "../components/sellerAffiliateApplications.js";
import { SellerAffiliateChatTile } from "../components/sellerAffiliateChatSetting.js";
import { SellerAffiliateSettingsRow } from "../components/sellerAffiliateSettingTiles.js";

const RUNTIME_KEY = "sellerAffiliates";
const MODAL_KEY = "slraf-affiliate-modal";
// Ketikan di kolom cari disimpan dengan aksi ini dan disaring langsung di
// daftar yang sudah tampil, tanpa render ulang (lihat bindEvents).
const FILTER_DRAFT_ACTION = "seller-affiliates:filter-draft";
const STATUS_FILTERS = [
  ["", "Semua"],
  ["active", "Aktif"],
  ["inactive", "Nonaktif"],
];
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const affiliateFormDraft = {
  key: "",
  // updated_at marketing saat isi form diambil (mode edit).
  version: "",
  draft: null,
  dirty: false,
};
let slugCheckTimer = null;

function scheduleSlugCheck(actions, referralCode) {
  clearSlugCheckTimer();
  slugCheckTimer = window.setTimeout(() => {
    slugCheckTimer = null;
    actions.checkSlug(referralCode);
  }, 400);
}

function clearSlugCheckTimer() {
  if (slugCheckTimer) {
    window.clearTimeout(slugCheckTimer);
    slugCheckTimer = null;
  }
}
const DEFAULT_RUNTIME = {
  saving: false,
  checkingSlug: false,
  copyId: null,
  togglingId: null,
  error: "",
  slugState: null,
  query: {
    keyword: "",
    status: "",
    page: 1,
    pageSize: 10,
  },
};

export function SellerAffiliatesModalPage() {
  let root = null;
  let unsubscribe = null;
  let currentContext = null;

  const rerender = () => render(root, currentContext, actions);

  const actions = {
    createNew() {
      runtimeReset();
      clearAffiliateFormDraft();
      currentContext?.router?.navigate("/seller/affiliates?mode=create");
    },
    showDetail(affiliate) {
      runtimeReset();
      clearAffiliateFormDraft();
      currentContext?.router?.navigate(buildPath({ affiliateId: affiliate.id, mode: "detail" }));
    },
    editAffiliate(affiliate) {
      runtimeReset();
      clearAffiliateFormDraft();
      currentContext?.router?.navigate(buildPath({ affiliateId: affiliate.id, mode: "edit" }));
    },
    closeModal() {
      runtimeReset();
      clearAffiliateFormDraft();
      currentContext?.router?.navigate("/seller/affiliates");
    },
    applyFilters(nextFilters) {
      setRuntime({
        query: {
          ...runtimeState().query,
          ...nextFilters,
          page: 1,
        },
      });
    },
    changePage(nextPage) {
      setRuntime({
        query: {
          ...runtimeState().query,
          page: nextPage,
        },
      });
    },
    changePerPage(nextPageSize) {
      setRuntime({
        query: {
          ...runtimeState().query,
          page: 1,
          pageSize: nextPageSize,
        },
      });
    },
    async submit(payload) {
      const selectedId = currentContext?.query?.affiliate_id ?? "";
      const mode = currentMode(currentContext);
      setRuntime({ saving: true, error: "" });

      try {
        const validationError = validateAffiliatePayload(payload, mode);
        if (validationError) {
          setRuntime({ saving: false, error: validationError });
          showToast(validationError, { type: "error" });
          return;
        }

        const availability = await sellerAffiliateService.checkSlugAvailability(payload.referral_code, {
          ignoreAffiliateId: mode === "edit" ? selectedId : null,
        });

        if (!availability?.is_available) {
          setRuntime({
            saving: false,
            slugState: {
              is_available: false,
              message: `URL marketing ${availability?.referral_code || sellerAffiliateService.normalizeSlug(payload.referral_code)} sudah dipakai marketing lain.`,
            },
            error: "URL marketing sudah dipakai.",
          });
          return;
        }

        const normalizedPayload = sellerAffiliateService.normalizePayload(payload);
        const affiliate = mode === "edit" && selectedId
          ? await sellerAffiliateService.update(selectedId, normalizedPayload)
          : await sellerAffiliateService.create(normalizedPayload);

        upsertAffiliate({
          ...normalizedPayload,
          ...affiliate,
          referral_code: affiliate?.referral_code || normalizedPayload.referral_code,
          phone_number: affiliate?.phone_number || normalizedPayload.phone_number,
          status: affiliate?.status || normalizedPayload.status,
        });
        syncAffiliateSnapshot();
        setRuntime({
          saving: false,
          error: "",
          slugState: {
            is_available: true,
            message: `Link ${affiliate?.referral_code || normalizedPayload.referral_code} siap dibagikan.`,
          },
        });
        showToast(mode === "edit" ? "Marketing berhasil diperbarui." : "Marketing berhasil dibuat.", { type: "success" });
        clearAffiliateFormDraft();
        currentContext?.router?.navigate(buildPath({ affiliateId: affiliate?.id, mode: "detail" }));
      } catch (error) {
        // Mis. "Email sudah terdaftar." dari server, bukan pesan umum.
        const message = apiErrorMessage(error, "Marketing gagal disimpan.");
        setRuntime({
          saving: false,
          error: message,
        });
        showToast(message, { type: "error" });
      }
    },
    async toggleStatus(affiliate) {
      const nextStatus = affiliate.status === "active" ? "inactive" : "active";
      setRuntime({ togglingId: affiliate.id, error: "" });

      try {
        const updated = await sellerAffiliateService.update(affiliate.id, {
          name: affiliate.user?.name || affiliate.name || "",
          email: affiliate.user?.email || affiliate.email || "",
          referral_code: affiliate.referral_code || "",
          phone_number: affiliate.phone_number || affiliate.user?.phone_number || "",
          status: nextStatus,
        });
        upsertAffiliate(updated);
        syncAffiliateSnapshot();
        showToast(nextStatus === "active" ? "Marketing diaktifkan." : "Marketing dinonaktifkan.", { type: "success" });
      } catch (error) {
        const message = apiErrorMessage(error, "Status marketing gagal diperbarui.");
        setRuntime({ error: message });
        showToast(message, { type: "error" });
      } finally {
        setRuntime({ togglingId: null });
      }
    },
    async checkSlug(slug) {
      const normalized = sellerAffiliateService.normalizeSlug(slug);

      if (!normalized) {
        // Belum ada slug yang diketik -- bukan berarti sudah dipakai, jadi
        // tidak ada apa-apa yang perlu ditampilkan sebagai galat.
        setRuntime({ checkingSlug: false, slugState: null });
        return;
      }

      setRuntime({ checkingSlug: true, slugState: null, error: "" });

      try {
        const availability = await sellerAffiliateService.checkSlugAvailability(normalized, {
          ignoreAffiliateId: currentMode(currentContext) === "edit" ? currentContext?.query?.affiliate_id ?? null : null,
        });
        setRuntime({
          checkingSlug: false,
          slugState: {
            is_available: Boolean(availability?.is_available),
            message: availability?.is_available
              ? `URL marketing ${availability.referral_code} tersedia.`
              : `URL marketing ${availability?.referral_code || normalized} sudah dipakai marketing lain.`,
          },
        });
      } catch (error) {
        setRuntime({
          checkingSlug: false,
          slugState: {
            is_available: false,
            message: error?.message ?? "URL marketing gagal diperiksa.",
          },
        });
      }
    },
    openLanding(affiliate) {
      const url = sellerAffiliateService.landingUrl(affiliate?.referral_code ?? "", sellerState.snapshot("showroom", null)?.slug ?? "");
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    },
    async copyLanding(affiliate) {
      const url = sellerAffiliateService.landingUrl(affiliate?.referral_code ?? "", sellerState.snapshot("showroom", null)?.slug ?? "");
      if (!url) {
        showToast("Link marketing belum tersedia.", { type: "info" });
        return;
      }

      setRuntime({ copyId: affiliate.id });

      try {
        await navigator.clipboard.writeText(url);
        showToast("Link marketing berhasil disalin.", { type: "success" });
      } catch (error) {
        showToast("Browser ini tidak bisa menyalin link secara otomatis.", { type: "error" });
      } finally {
        setRuntime({ copyId: null });
      }
    },
  };

  return createPageLifecycle({
    bootstrap(context) {
      currentContext = context;
      ensureRuntime();
      runtimeReset();
    },
    mount(context) {
      currentContext = context;
      ensureRuntime();
      root = document.createElement("div");
      render(root, context, actions);
      return root;
    },
    hydrate(context) {
      currentContext = context;
      render(root, context, actions);
    },
    bindEvents(context) {
      currentContext = context;
      // Ketikan di kolom cari disaring langsung di daftar yang sudah tampil
      // (applyAffiliateListView), bukan lewat render ulang, supaya kolomnya
      // tidak dibuat ulang di tengah ketikan dan keyboard HP tidak terganggu.
      unsubscribe = appStore.subscribe((state, action) => {
        if (action !== FILTER_DRAFT_ACTION) {
          render(root, currentContext, actions);
        }
      });
      return () => unsubscribe?.();
    },
    dispose() {
      closeAffiliateModal();
      disposeSellerAffiliateApplications();
      clearAffiliateFormDraft();
      unsubscribe = null;
      appStore.destroyRuntimeState(RUNTIME_KEY);
    },
  });
}

function render(root, context, actions) {
  if (!root || !context) {
    return;
  }

  ensureShowroomPageStyle();
  ensureSellerMarketingStyle();

  const focus = captureFocus(root);
  const snapshotPayload = sellerState.snapshot("affiliates", { affiliates: [], meta: {} });
  const workingPayload = sellerState.working("sellerAffiliates", "affiliates", snapshotPayload);
  const listPayload = workingPayload ?? snapshotPayload ?? { affiliates: [], meta: {} };
  const affiliates = listPayload.affiliates ?? [];
  const listHydratedAt = appStore.get("working.sellerAffiliates.affiliates.hydratedAt", 0) ?? 0;
  const runtime = runtimeState();
  const query = runtime.query ?? DEFAULT_RUNTIME.query;
  const counts = sellerAffiliateService.counts(affiliates);
  // Batas marketing aktif dari paket showroom (Master Harga); null = tanpa
  // batas. Server tetap yang menolak bila batasnya tercapai.
  const marketingLimit = normalizeMarketingLimit(listPayload.meta?.marketing_limit);
  // Status disaring saat daftar dibuat. Kata kunci dan halaman disaring di
  // daftar yang sudah tampil (applyAffiliateListView) supaya kolom cari
  // tidak dibuat ulang setiap ketikan.
  const statusAffiliates = filterAffiliates(affiliates, { ...query, keyword: "" });
  const selectedAffiliate = sellerAffiliateService.resolveSelectedAffiliate({
    affiliates,
    affiliateId: context.query.affiliate_id ?? "",
  });
  const mode = currentMode(context);
  const modalOpen = mode === "create" || (Boolean(context.query.affiliate_id) && ["detail", "edit"].includes(mode));
  const loading = !listHydratedAt && !(snapshotPayload?.affiliates?.length);
  const showroomSlug = sellerState.snapshot("showroom", null)?.slug ?? "";

  const layout = node("section", "slraf_page", "slrs slraf");
  layout.dataset.ds = "seller.affiliates.page";
  layout.append(pageHead(context.router, actions));

  if (runtime.error && !modalOpen) {
    layout.append(messageNode("slraf_error_section", "error", runtime.error));
  }

  const limitNotice = marketingLimitNotice(marketingLimit, counts.active);
  if (limitNotice) {
    layout.append(messageNode("slraf_marketing_limit_notice", "warn", limitNotice));
  }

  layout.append(applyDesignHook(summarySection({ affiliates, counts, marketingLimit }), "seller.affiliates.summary"));
  // Pendaftar Marketing lewat link pendaftaran. ?applications=pending (dari
  // email dan pemberitahuan) langsung menggulir ke bagian ini. Dibuat lebih
  // dulu karena petak saklarnya memakai keadaan bagian ini.
  const applications = SellerAffiliateApplicationsSection({
    showroomSlug,
    focusPending: context.query.applications === "pending",
    onApproved: (affiliate) => {
      upsertAffiliate(affiliate);
      syncAffiliateSnapshot();
    },
  });
  // Saklar berjejer di bawah Ringkasan. "Alihkan chat ke Showroom" tampil
  // setelah daftar marketing membawa pengaturannya (meta.chat_settings).
  const settingsRow = SellerAffiliateSettingsRow([
    SellerAffiliateChatTile({ settings: listPayload.meta?.chat_settings ?? null }),
    SellerAffiliateApplicationsOpenTile(),
  ]);
  if (settingsRow) {
    layout.append(settingsRow);
  }
  layout.append(
    applications,
    applyDesignHook(listSection({
      affiliates: statusAffiliates,
      counts,
      query,
      sourceTotal: affiliates.length,
      loading,
      runtime,
      actions,
      showroomSlug,
    }), "seller.affiliates.list"),
  );

  root.replaceChildren(layout);
  restoreFocus(root, focus);

  if (modalOpen) {
    openAffiliateModal({ mode, selectedAffiliate, runtime, actions });
  } else {
    closeAffiliateModal();
  }
}

function openAffiliateModal({ mode, selectedAffiliate, runtime, actions }) {
  const isCreate = mode === "create";
  const isEdit = mode === "edit";
  const showroomSlug = sellerState.snapshot("showroom", null)?.slug ?? "";
  const content = document.createElement("section");
  content.id = isCreate ? "slraf_create_modal_content_section" : isEdit ? "slraf_edit_modal_content_section" : "slraf_detail_modal_content_section";
  content.className = "slraf-modal";

  if (mode === "detail") {
    content.append(affiliateDetailPanel({
      affiliate: selectedAffiliate,
      showroomSlug,
      actions: {
        onEdit: () => selectedAffiliate ? actions.editAffiliate(selectedAffiliate) : null,
        onCopyLanding: () => selectedAffiliate ? actions.copyLanding(selectedAffiliate) : null,
        onOpenLanding: () => selectedAffiliate ? actions.openLanding(selectedAffiliate) : null,
      },
    }));
  } else {
    const formDraft = ensureAffiliateFormDraft({
      mode,
      affiliate: isEdit ? selectedAffiliate : null,
    });
    content.append(applyDesignHook(affiliateFormView({
      affiliate: isEdit ? selectedAffiliate : null,
      draftOverride: formDraft,
      mode,
      showroomSlug,
      saving: runtime.saving,
      checkingSlug: runtime.checkingSlug,
      error: runtime.error,
      slugState: runtime.slugState,
      onSubmit: (payload) => actions.submit(payload),
      onDraftChange: (draft) => {
        updateAffiliateFormDraft(draft);
        scheduleSlugCheck(actions, draft.referral_code);
      },
      onCreateNew: () => actions.createNew(),
      onOpenLanding: (affiliate) => actions.openLanding(affiliate),
      onCopyLanding: (affiliate) => actions.copyLanding(affiliate),
    }), "seller.affiliates.form"));
  }

  // Modal menggunakan tombol X bawaan pada header untuk semua mode.
  openModal(content, {
    key: MODAL_KEY,
    title: isCreate ? "Tambah Marketing" : isEdit ? "Edit Marketing" : "Detail Marketing",
    description: isCreate
      ? ""
      : isEdit
        ? "Ubah data, link, status, atau password marketing ini."
        : "Data dan link marketing ini.",
    size: "lg",
    footer: null,
    panelId: isCreate ? "slraf_create_modal" : isEdit ? "slraf_edit_modal" : "slraf_detail_modal",
    headerId: "slraf_modal_header_section",
    bodyId: "slraf_modal_body_section",
    closeButtonId: "slraf_modal_close_button",
    onClose: () => actions.closeModal(),
    preserveContentOnSameSignature: true,
    contentSignature: affiliateModalSignature({ mode, selectedAffiliate, runtime }),
  });
}

function closeAffiliateModal() {
  const modal = appStore.get("ui.modal", null);
  if (modal?.key === MODAL_KEY) {
    closeModal({ notify: false });
  }
}

function affiliateModalSignature({ mode, selectedAffiliate, runtime }) {
  const id = mode === "create" ? "new" : String(selectedAffiliate?.id ?? "missing");
  const detailVersion = mode === "detail"
    ? `${selectedAffiliate?.updated_at ?? ""}:${selectedAffiliate?.status ?? ""}`
    : mode === "edit"
      // Berubah hanya saat isi form diambil ulang dari data yang lebih baru
      // (ensureAffiliateFormDraft), supaya form yang tampil ikut diganti.
      ? affiliateFormDraft.version
      : "";

  return [
    mode,
    id,
    detailVersion,
    runtime.saving ? "saving" : "idle",
    // checkingSlug SENGAJA tidak ikut di sini. checkSlug() (dipicu debounce
    // 400ms setelah user berhenti mengetik URL marketing) langsung
    // setRuntime({checkingSlug: true, ...}) begitu timer-nya jalan -- kalau
    // ini ikut masuk signature, modal langsung dianggap "beda" dan
    // dibongkar ulang penuh PERSIS di titik itu, padahal checkingSlug
    // sendiri tidak pernah dirender jadi apa pun yang terlihat (lihat
    // sellerAffiliateForm.js -- cuma dipakai untuk menyembunyikan pesan
    // error saat masih diperiksa). Hasilnya form kehilangan fokus setiap
    // kali user berhenti mengetik sejenak. slugState di bawah ini sudah
    // cukup menangkap perubahan yang benar-benar perlu tampil (hasil
    // pengecekan selesai), tanpa rebuild ekstra untuk fase "sedang
    // memeriksa" yang tidak terlihat itu.
    runtime.error ?? "",
    runtime.slugState?.is_available === true ? "slug-ok" : runtime.slugState?.is_available === false ? "slug-fail" : "slug-none",
    runtime.slugState?.message ?? "",
  ].join("|");
}

function ensureAffiliateFormDraft({ mode, affiliate = null }) {
  const key = affiliateDraftKey(mode, affiliate);
  // Form Edit bisa terbuka dari salinan daftar di browser yang lebih lama,
  // lalu daftar baru dari server datang. Selama pemilik belum mengetik, isi
  // form ikut data baru supaya nilai lama (mis. rekening kosong) tidak ikut
  // tersimpan lagi.
  const version = mode === "edit" ? String(affiliate?.updated_at ?? "") : "";
  const outdated = !affiliateFormDraft.dirty && affiliateFormDraft.version !== version;
  if (affiliateFormDraft.key !== key || !affiliateFormDraft.draft || outdated) {
    affiliateFormDraft.key = key;
    affiliateFormDraft.version = version;
    affiliateFormDraft.draft = seedAffiliateDraft(mode, affiliate);
    affiliateFormDraft.dirty = false;
  }

  return affiliateFormDraft.draft;
}

function updateAffiliateFormDraft(draft = {}) {
  if (!affiliateFormDraft.key) {
    return;
  }

  affiliateFormDraft.draft = {
    ...sellerAffiliateService.emptyDraft(),
    ...(affiliateFormDraft.draft ?? {}),
    ...draft,
  };
  affiliateFormDraft.dirty = true;
}

function clearAffiliateFormDraft() {
  affiliateFormDraft.key = "";
  affiliateFormDraft.version = "";
  affiliateFormDraft.draft = null;
  affiliateFormDraft.dirty = false;
  clearSlugCheckTimer();
}

function affiliateDraftKey(mode, affiliate) {
  return `${mode}:${mode === "create" ? "new" : affiliate?.id ?? "missing"}`;
}

function seedAffiliateDraft(mode, affiliate) {
  if (mode === "edit" && affiliate) {
    return {
      name: affiliate.user?.name ?? affiliate.name ?? "",
      email: affiliate.user?.email ?? affiliate.email ?? "",
      referral_code: affiliate.referral_code ?? "",
      phone_number: affiliate.phone_number ?? affiliate.user?.phone_number ?? "",
      status: affiliate.status ?? "active",
      bank_type: affiliate.bank_type ?? "",
      bank_account_number: affiliate.bank_account_number ?? "",
      bank_account_name: affiliate.bank_account_name ?? "",
      password: "",
      password_confirmation: "",
    };
  }

  return {
    ...sellerAffiliateService.emptyDraft(),
    password: "",
    password_confirmation: "",
  };
}

function pageHead(router, actions) {
  const wrap = node("div", "slraf_header", "slraf-head");
  wrap.dataset.ds = "seller.affiliates.hero";

  const header = node("header", "slraf_page_header", "slrs-head");
  const crumb = textNode("p", "slrs-crumb", "");
  const home = document.createElement("button");
  home.type = "button";
  home.id = "slraf_dashboard_button";
  home.className = "slrs-crumb-link";
  home.textContent = "Home";
  home.addEventListener("click", () => router?.navigate("/seller"));
  crumb.append(home, document.createTextNode(" / "), menuTitleNode(appStore, "span", "", "seller.affiliates", "Marketing"));
  header.append(
    crumb,
    menuTitleNode(appStore, "h1", "slrs-title", "seller.affiliates", "Marketing"),
  );

  wrap.append(header, createButton(actions.createNew));
  return wrap;
}

function createButton(onClick, id = "slraf_create_button") {
  const button = Button({ id, label: "Tambah Marketing", onClick, designHook: "shared.button.primary" });
  button.classList.add("slraf-main-btn");
  button.prepend(createIcon("plus", { className: "h-4 w-4" }));
  return button;
}

/** Keterangan saat batas marketing aktif paket showroom sudah tercapai. */
function marketingLimitNotice(limit, activeCount) {
  if (limit === null || activeCount < limit) {
    return "";
  }
  return limit === 0
    ? "Paket showroom Anda belum termasuk marketing aktif. Ganti paket untuk mengaktifkan marketing."
    : `Batas paket tercapai: ${limit} marketing aktif. Nonaktifkan marketing lain atau ganti paket untuk menambah marketing aktif.`;
}

function summarySection({ affiliates, counts, marketingLimit = null }) {
  const totals = summarizeMetrics(affiliates);
  const { card, body } = ShowroomSectionCard({
    id: "slraf_summary_section",
    icon: "chart",
    title: "Ringkasan",
  });

  // Petak berwarna seperti Ringkasan di Transaksi: Total komisi jadi kartu
  // utama berwarna showroom, sisanya satu warna per angka.
  const stats = node("dl", "slraf_summary_stats", "slraf-tiles");
  stats.append(
    summaryTile({ id: "slraf_summary_commission", tone: "main", icon: "commission", label: "Total komisi", value: totals.commission }),
    summaryTile({ id: "slraf_summary_total", tone: "total", icon: "affiliate", label: "Total marketing", value: counts.total.toLocaleString("id-ID") }),
    summaryTile({
      id: "slraf_summary_active",
      tone: "active",
      icon: "circleCheck",
      label: "Marketing aktif",
      value: counts.active.toLocaleString("id-ID"),
      help: `${counts.inactive.toLocaleString("id-ID")} nonaktif${marketingLimit !== null ? ` · batas paket ${marketingLimit.toLocaleString("id-ID")}` : ""}`,
    }),
    summaryTile({
      id: "slraf_summary_clicks",
      tone: "clicks",
      icon: "link",
      label: "Klik link",
      value: totals.clicks.toLocaleString("id-ID"),
      help: `${totals.leads.toLocaleString("id-ID")} prospek`,
    }),
  );

  body.append(stats, prospectExplanation());
  return card;
}

function summaryTile({ id, tone, icon, label, value, help = "" }) {
  const tile = node("div", id, "slraf-tile");
  tile.dataset.tone = tone;
  // Ikon di dalam <dt>: <dl> hanya boleh berisi dt/dd per baris.
  const term = textNode("dt", "slraf-tile-label", "");
  const badge = node("span", "", "slraf-tile-icon");
  badge.setAttribute("aria-hidden", "true");
  badge.append(createIcon(icon));
  // Ikon besar samar di pojok petak, hanya hiasan.
  const mark = node("span", "", "slraf-tile-mark");
  mark.setAttribute("aria-hidden", "true");
  mark.append(createIcon(icon));
  term.append(badge, textNode("span", "", label), mark);
  tile.append(term, markLongStatValue(textNode("dd", "slraf-tile-value", value), value));
  if (help) {
    tile.append(textNode("dd", "slraf-tile-help", help));
  }
  return tile;
}

function prospectExplanation() {
  const details = node("details", "slraf_prospect_explanation_section", "slraf-explain");
  const summary = document.createElement("summary");
  summary.id = "slraf_prospect_explanation_title";
  summary.append(
    createIcon("info"),
    textNode("span", "", "Bagaimana klik dan prospek dihitung?"),
    createIcon("chevronRight", { className: "slraf-explain-chev" }),
  );

  const body = node("div", "slraf_prospect_explanation_body", "slraf-explain-body");
  body.append(
    richText([["strong", "Klik"], " tercatat setiap kali link marketing dibuka. Carlynk juga mencatat transaksi dan komisi dari link tersebut."]),
    richText([["strong", "Prospek"], " belum dicatat tersendiri, jadi angkanya 0 selama datanya belum tersedia. Klik tidak otomatis dihitung sebagai prospek."]),
    richText(["Untuk menjangkau calon pembeli, bagikan link marketing lewat tombol Salin link atau Buka."]),
  );

  details.append(summary, body);
  return details;
}

function listSection({ affiliates, counts, query, sourceTotal, loading, runtime, actions, showroomSlug }) {
  const countPill = sourceTotal ? ShowroomPill(`${affiliates.length} marketing`) : null;
  if (countPill) {
    countPill.id = "slraf_list_count";
  }
  const { card, body } = ShowroomSectionCard({
    id: "slraf_list_section",
    icon: "affiliate",
    title: "Daftar marketing",
    aside: countPill,
  });

  if (loading) {
    body.append(loadingBlock("slraf_list_loading_section"));
    return card;
  }

  if (!sourceTotal) {
    body.append(emptyBlock({
      id: "slraf_list_empty_section",
      icon: "affiliate",
      title: "Belum ada marketing",
      text: "Tambahkan marketing supaya mereka bisa membagikan link showroom Anda ke calon pembeli.",
      action: createButton(() => actions.createNew(), "slraf_empty_create_button"),
    }));
    return card;
  }

  const applyView = (nextQuery) => applyAffiliateListView(card, nextQuery, actions);

  body.append(listTools({
    query,
    counts,
    onKeyword: (keyword) => {
      const current = runtimeState();
      const nextQuery = {
        ...(current.query ?? DEFAULT_RUNTIME.query),
        keyword,
        page: 1,
      };
      appStore.patchState(`runtime.${RUNTIME_KEY}`, { ...current, query: nextQuery }, FILTER_DRAFT_ACTION);
      applyView(nextQuery);
    },
    onStatus: (status) => actions.applyFilters({ status }),
  }));

  const list = node("div", "slraf_affiliates_table", "slraf-rows");
  affiliates.forEach((affiliate) => list.append(affiliateRow(affiliate, { runtime, actions, showroomSlug })));

  const reset = Button({
    id: "slraf_reset_filter_button",
    label: "Tampilkan semua marketing",
    variant: "netral",
    onClick: () => actions.applyFilters({ keyword: "", status: "" }),
  });
  reset.classList.add("slraf-main-btn");
  list.append(emptyBlock({
    id: "slraf_list_empty_section",
    icon: "search",
    title: "Marketing tidak ditemukan",
    text: "Ubah kata kunci atau pilih status lain untuk melihat marketing lain.",
    action: reset,
  }));

  const pages = node("div", "slraf_pagination_section", "slraf-pages");
  body.append(list, pages);
  applyView(query);
  return card;
}

function listTools({ query, counts, onKeyword, onStatus }) {
  const section = node("div", "slraf_filter_section", "slraf-tools");
  section.dataset.ds = "seller.affiliates.filters";

  const searchWrap = document.createElement("label");
  searchWrap.className = "slraf-search";
  const search = document.createElement("input");
  search.id = "slraf_search_input";
  search.type = "search";
  search.value = query.keyword ?? "";
  search.placeholder = "Cari nama, email, nomor WA, atau URL";
  search.autocomplete = "off";
  search.setAttribute("aria-label", "Cari marketing");
  search.addEventListener("input", () => onKeyword(search.value));
  searchWrap.append(createIcon("search"), search);

  const chips = node("div", "slraf_status_filter_section", "slraf-chips");
  chips.setAttribute("role", "group");
  chips.setAttribute("aria-label", "Saring status marketing");
  const chipCounts = { "": counts.total, active: counts.active, inactive: counts.inactive };
  STATUS_FILTERS.forEach(([value, label]) => {
    chips.append(filterChip({
      id: `slraf_status_filter_${value || "all"}`,
      label,
      count: chipCounts[value] ?? 0,
      active: value === String(query.status ?? ""),
      onClick: () => onStatus(value),
    }));
  });

  section.append(searchWrap, chips);
  return section;
}

function filterChip({ id, label, count, active, onClick }) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.id = id;
  chip.className = active ? "slraf-chip is-active" : "slraf-chip";
  chip.setAttribute("aria-pressed", active ? "true" : "false");
  chip.append(document.createTextNode(label), textNode("span", "slraf-chip-count", String(count)));
  chip.addEventListener("click", () => {
    if (!active) {
      onClick();
    }
  });
  return chip;
}

/**
 * Saring daftar yang sudah tampil menurut kata kunci lalu tampilkan halaman
 * yang dipilih, tanpa render ulang. Status sudah disaring saat daftar dibuat.
 * Pencocokan sama dengan filterAffiliates().
 */
function applyAffiliateListView(card, query, actions) {
  if (!card) {
    return;
  }

  const needle = String(query?.keyword ?? "").trim().toLowerCase();
  const rows = Array.from(card.querySelectorAll(".slraf-row"));
  const matched = rows.filter((row) => !needle || (row.dataset.search ?? "").includes(needle));
  const pageSize = Math.max(1, Number(query?.pageSize || 10));
  const totalPages = Math.max(1, Math.ceil(matched.length / pageSize));
  const page = Math.min(Math.max(1, Number(query?.page || 1)), totalPages);
  const shown = new Set(matched.slice((page - 1) * pageSize, page * pageSize));
  rows.forEach((row) => {
    row.hidden = !shown.has(row);
  });

  const empty = card.querySelector("#slraf_list_empty_section");
  if (empty) {
    empty.hidden = matched.length > 0;
  }
  const count = card.querySelector("#slraf_list_count");
  if (count) {
    count.textContent = `${matched.length} marketing`;
  }
  const pages = card.querySelector("#slraf_pagination_section");
  if (pages) {
    // Pilihan jumlah per halaman tetap tampil selama daftar lebih panjang
    // dari pilihan terkecil, supaya pengguna bisa kembali ke 10.
    const paged = matched.length > PAGE_SIZE_OPTIONS[0];
    pages.hidden = !paged;
    pages.replaceChildren(...(paged ? listPager({
      prefix: "slraf",
      page,
      totalPages,
      pageSize,
      onChange: (nextPage) => actions.changePage(nextPage),
      onPerPageChange: (nextPageSize) => actions.changePerPage(nextPageSize),
    }) : []));
  }
}

function listPager({ prefix, page, totalPages, pageSize, onChange, onPerPageChange }) {
  const size = document.createElement("label");
  size.className = "slraf-pages-size";
  const select = document.createElement("select");
  select.id = `${prefix}_pagination_page_size_input`;
  PAGE_SIZE_OPTIONS.forEach((option) => {
    const item = document.createElement("option");
    item.value = String(option);
    item.textContent = String(option);
    item.selected = Number(option) === Number(pageSize);
    select.append(item);
  });
  select.addEventListener("change", () => onPerPageChange(Number(select.value)));
  size.append(document.createTextNode("Tampilkan"), select, document.createTextNode("per halaman"));

  const pager = node("div", `${prefix}_pagination_controls`, "slraf-pager");
  const previous = pagerButton({
    id: `${prefix}_pagination_previous_button`,
    icon: "arrowLeft",
    label: "Halaman sebelumnya",
    disabled: page <= 1,
    onClick: () => onChange(page - 1),
  });
  const label = textNode("span", "slraf-pager-label", `Halaman ${page} dari ${totalPages}`);
  label.id = `${prefix}_pagination_label`;
  const next = pagerButton({
    id: `${prefix}_pagination_next_button`,
    icon: "arrowRight",
    label: "Halaman berikutnya",
    disabled: page >= totalPages,
    onClick: () => onChange(page + 1),
  });
  pager.append(previous, label, next);
  if (totalPages <= 1) {
    return [size];
  }
  return [size, pager];
}

function pagerButton({ id, icon, label, disabled, onClick }) {
  const button = Button({ id, label: "", variant: "ghost", disabled, onClick });
  button.classList.add("slrs-btn-quiet");
  button.setAttribute("aria-label", label);
  button.title = label;
  button.append(createIcon(icon, { className: "h-4 w-4" }));
  return button;
}

function affiliateRow(affiliate, { runtime, actions, showroomSlug }) {
  const affiliateId = affiliate?.id ?? "unknown";
  const row = node("article", `slraf_affiliate_row_${affiliateId}_section`, "slraf-row");
  row.dataset.search = affiliateSearchText(affiliate);

  // Nama marketing membuka detailnya (pola sama dengan baris Inspeksi), jadi
  // tidak perlu tombol Detail terpisah di tiap baris.
  const main = document.createElement("button");
  main.type = "button";
  main.id = `slraf_detail_button_${affiliateId}`;
  main.className = "slraf-row-main has-avatar";
  main.title = "Lihat detail marketing";
  main.addEventListener("click", () => actions.showDetail(affiliate));
  const avatar = textNode("span", affiliate?.status === "active" ? "slraf-row-avatar is-active" : "slraf-row-avatar", initials(affiliateName(affiliate)));
  avatar.setAttribute("aria-hidden", "true");
  const head = node("span", `slraf_affiliate_identity_${affiliateId}_section`, "slraf-row-head");
  head.append(textNode("span", "slraf-row-name", affiliateName(affiliate)), affiliateStatusPill(affiliate?.status));
  main.append(
    avatar,
    head,
    textNode("span", "slraf-row-sub", affiliateContact(affiliate)),
    createIcon("chevronRight", { className: "slraf-row-go" }),
  );

  const url = sellerAffiliateService.landingUrl(affiliate?.referral_code ?? "", showroomSlug);
  const link = node("p", `slraf_affiliate_landing_${affiliateId}_section`, url ? "slraf-row-link" : "slraf-row-link is-empty");
  link.append(createIcon("link"), textNode("span", "", url ? url.replace(/^https?:\/\//, "") : "Link belum tersedia"));

  const stats = textNode("p", "slraf-row-stats", "");
  stats.id = `slraf_affiliate_stats_${affiliateId}_section`;
  stats.append(...performanceParts(affiliate));

  const isActive = affiliate?.status === "active";
  const copying = runtime.copyId === affiliate?.id;
  const toggling = runtime.togglingId === affiliate?.id;
  const tools = node("div", `slraf_affiliate_actions_${affiliateId}_section`, "slraf-tools-row");
  tools.append(
    rowTool({
      id: `slraf_copy_link_button_${affiliateId}`,
      label: copying ? "Menyalin..." : "Salin link",
      icon: "link",
      variant: "netral",
      disabled: copying,
      onClick: () => actions.copyLanding(affiliate),
    }),
    rowTool({
      id: `slraf_open_landing_button_${affiliateId}`,
      label: "Buka",
      icon: "globe",
      variant: "netral",
      onClick: () => actions.openLanding(affiliate),
    }),
    rowTool({
      id: `slraf_edit_button_${affiliateId}`,
      label: "Edit",
      icon: "edit",
      variant: "netral",
      onClick: () => actions.editAffiliate(affiliate),
    }),
    rowTool({
      id: `slraf_toggle_status_button_${affiliateId}`,
      label: toggling ? "Memproses..." : isActive ? "Nonaktifkan" : "Aktifkan",
      icon: isActive ? "lock" : "unlock",
      // Hijau = mengaktifkan, merah = menonaktifkan (aturan warna tombol).
      variant: isActive ? "tidak" : "ya",
      disabled: toggling,
      onClick: () => actions.toggleStatus(affiliate),
    }),
  );

  row.append(main, link, stats, tools);
  return row;
}

/** Tombol baris berwarna penuh supaya mudah terlihat: biru netral, hijau ya, merah tidak. */
function rowTool({ id, label, icon, onClick, disabled = false, variant = "netral" }) {
  const button = Button({ id, label, variant, disabled, onClick });
  button.classList.add("slraf-row-btn");
  button.prepend(createIcon(icon, { className: "h-4 w-4" }));
  return button;
}

function initials(name) {
  return String(name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function quietButton({ id, label, icon, onClick, disabled = false }) {
  const button = Button({ id, label, variant: "ghost", disabled, onClick });
  button.classList.add("slrs-btn-quiet", "slraf-quiet-btn");
  button.prepend(createIcon(icon, { className: "h-4 w-4" }));
  return button;
}

function affiliateStatusPill(status) {
  const meta = sellerAffiliateService.statusMeta(status);
  return ShowroomPill(meta.label, status === "active" ? "ok" : "muted");
}

function performanceParts(affiliate) {
  const clicks = numberValue(affiliate?.click_count ?? affiliate?.total_clicks ?? affiliate?.clicks_count);
  const leads = numberValue(affiliate?.lead_count ?? affiliate?.total_leads ?? affiliate?.prospect_count ?? affiliate?.prospects_count);
  const transactions = numberValue(affiliate?.transaction_count ?? affiliate?.total_transactions ?? affiliate?.conversions_count);
  const commission = affiliate?.total_commission
    ?? affiliate?.commission_total
    ?? affiliate?.settlement_total
    ?? affiliate?.total_settlement
    ?? 0;

  // Angka per marketing sebagai chip kecil; komisi diberi warna supaya
  // langsung terbaca.
  const chips = [statChip("link", `${clicks.toLocaleString("id-ID")} klik`)];
  if (leads > 0) {
    chips.push(statChip("users", `${leads.toLocaleString("id-ID")} prospek`));
  }
  chips.push(
    statChip("transaction", `${transactions.toLocaleString("id-ID")} transaksi`),
    statChip("commission", `Komisi ${formatCurrency(commission)}`, "is-money"),
  );
  return chips;
}

function statChip(icon, label, className = "") {
  const chip = textNode("span", className ? `slraf-stat-chip ${className}` : "slraf-stat-chip", "");
  const mark = createIcon(icon);
  mark.setAttribute("aria-hidden", "true");
  chip.append(mark, textNode("span", "", label));
  return chip;
}

function emptyBlock({ id, icon, title, text, action = null }) {
  const section = node("div", id, "slraf-empty");
  const tile = textNode("span", "slraf-empty-icon", "");
  tile.append(createIcon(icon));
  section.append(tile, textNode("p", "slraf-empty-title", title), textNode("p", "slraf-empty-text", text));
  if (action) {
    section.append(action);
  }
  return section;
}

function loadingBlock(id) {
  const section = node("div", id, "slraf-loading");
  section.setAttribute("aria-busy", "true");
  section.append(Skeleton({ lines: 3 }), Skeleton({ lines: 3 }));
  return section;
}

function messageNode(id, tone, text) {
  const message = node("p", id, `slraf-msg is-${tone}`);
  message.setAttribute("role", tone === "error" ? "alert" : "status");
  message.textContent = text;
  return message;
}

function affiliateDetailPanel({ affiliate, showroomSlug = "", actions = {} }) {
  const section = node("section", "slraf_detail_panel_section", "slraf-stack");

  if (!affiliate) {
    section.append(messageNode("slraf_detail_missing_section", "warn", "Marketing tidak ditemukan."));
    return section;
  }

  const identity = node("div", "slraf_detail_identity_section", "slraf-id");
  const tags = node("div", "slraf_detail_tags_section", "slraf-id-tags");
  tags.append(affiliateStatusPill(affiliate.status));
  identity.append(
    textNode("p", "slraf-id-name", affiliateName(affiliate)),
    textNode("p", "slraf-id-sub", affiliateContact(affiliate)),
    tags,
  );

  const actionBar = affiliateDetailActions({
    disabled: !affiliate,
    onEdit: actions.onEdit,
    onCopyLanding: actions.onCopyLanding,
    onOpenLanding: actions.onOpenLanding,
  });

  const url = sellerAffiliateService.landingUrl(affiliate.referral_code, showroomSlug);
  const facts = factRows("slraf_detail", [
    ["referral_code", "URL marketing", affiliate.referral_code, true],
    ["link", "Link lengkap", url, true],
    ["showroom", "Showroom", affiliate.showroom?.name],
    ["seller", "Pemilik", affiliate.seller?.name],
    ["bank", "Rekening komisi", affiliateBankLine(affiliate) || "Belum diisi"],
    ["created_at", "Dibuat", affiliate.created_at ? formatDate(affiliate.created_at) : ""],
    ["updated_at", "Diubah", affiliate.updated_at ? formatDate(affiliate.updated_at) : ""],
  ]);

  section.append(identity, actionBar, facts);
  return section;
}

function affiliateDetailActions({ disabled, onEdit, onCopyLanding, onOpenLanding }) {
  const wrap = node("div", "slraf_detail_actions_section", "slraf-detail-actions");

  const edit = Button({ id: "slraf_detail_edit_button", label: "Edit", variant: "primary", disabled, onClick: onEdit });
  edit.classList.add("slraf-main-btn");
  edit.prepend(createIcon("edit", { className: "h-4 w-4" }));
  const copy = quietButton({ id: "slraf_detail_copy_link_button", label: "Salin link", icon: "link", disabled, onClick: onCopyLanding });
  const open = quietButton({ id: "slraf_detail_open_landing_button", label: "Buka halaman", icon: "globe", disabled, onClick: onOpenLanding });

  wrap.append(edit, copy, open);
  return wrap;
}

/** items: [kunci id, label, nilai, mono]. Nilai kosong ditulis "-". */
function factRows(prefix, items) {
  const list = node("dl", `${prefix}_facts_section`, "slrs-rows");
  items.forEach(([key, label, value, mono = false]) => {
    const item = node("div", `${prefix}_fact_${key}_section`, "slrs-row");
    const detail = textNode("dd", value ? `slrs-value${mono ? " is-mono" : ""}` : "slrs-value is-empty", value || "-");
    item.append(textNode("dt", "slrs-label", label), detail);
    list.append(item);
  });
  return list;
}

/**
 * Form tambah/edit marketing di dalam modal. Nama kolom, isi yang dikirim,
 * dan draft (onDraftChange) sama dengan form lama (SellerAffiliateForm).
 */
function affiliateFormView({
  affiliate = null,
  draftOverride = null,
  mode = "create",
  showroomSlug = "",
  saving = false,
  checkingSlug = false,
  error = "",
  slugState = null,
  onSubmit = null,
  onDraftChange = null,
  onCreateNew = null,
  onOpenLanding = null,
  onCopyLanding = null,
} = {}) {
  const draft = draftOverride ?? affiliate ?? sellerAffiliateService.emptyDraft();
  const isEdit = mode === "edit";
  const wrap = node("section", "slraf_affiliate_form_section", "slraf-stack");

  if (isEdit && draft.status) {
    const identity = node("div", "slraf_affiliate_form_identity_section", "slraf-id");
    const tags = node("div", "slraf_affiliate_form_tags_section", "slraf-id-tags");
    tags.append(affiliateStatusPill(affiliate?.status ?? draft.status));
    if (affiliate?.created_at) {
      tags.append(textNode("span", "slraf-hint", `Dibuat ${formatDate(affiliate.created_at)}`));
    }
    identity.append(textNode("p", "slraf-id-name", draft.user?.name || draft.name || "Marketing"), tags);
    wrap.append(identity);
  }

  if (error) {
    wrap.append(messageNode("slraf_affiliate_form_error", "error", error));
  }

  const form = document.createElement("form");
  form.id = "slraf_affiliate_form";
  form.className = "slraf-form";

  const identityGroup = formGroup("slraf_affiliate_identity_group", "Data marketing");
  const identityGrid = node("div", "slraf_affiliate_identity_grid", "slraf-grid2");
  identityGrid.append(
    textField({
      id: "slraf_affiliate_name_input",
      name: "name",
      label: "Nama marketing",
      value: draft.user?.name ?? draft.name ?? "",
      placeholder: "Contoh: Joko Santoso",
      autocomplete: "name",
    }),
    textField({
      id: "slraf_affiliate_email_input",
      name: "email",
      type: "email",
      label: "Email login marketing",
      value: draft.user?.email ?? draft.email ?? "",
      placeholder: "marketing@contoh.com",
      note: "Dipakai marketing untuk masuk ke akunnya.",
      autocomplete: "off",
    }),
    textField({
      id: "slraf_affiliate_phone_number_input",
      name: "phone_number",
      type: "tel",
      label: "Nomor WhatsApp",
      value: draft.phone_number ?? draft.user?.phone_number ?? "",
      placeholder: "Contoh: 081234567890",
      inputmode: "tel",
    }),
    selectField({
      id: "slraf_affiliate_status_input",
      name: "status",
      label: "Status marketing",
      value: draft.status ?? "active",
      options: [["active", "Aktif"], ["inactive", "Nonaktif"]],
    }),
  );
  identityGroup.append(identityGrid);

  const storedBank = Boolean(isEdit && affiliate?.has_bank_account);
  const bankGroup = formGroup("slraf_affiliate_bank_group", "Rekening komisi");
  const bankGrid = node("div", "slraf_affiliate_bank_grid", "slraf-grid2");
  bankGrid.append(
    SearchableSelect({
      id: "slraf_affiliate_bank_type_input",
      name: "bank_type",
      label: "Bank",
      value: draft.bank_type ?? "",
      options: bankSelectOptions(masterBanks(), draft.bank_type ?? ""),
      emptyLabel: "Bank tidak ditemukan",
      optionMedia: (option) => bankLogo(option?.icon, { placeholder: !option }),
      labelClass: "slraf-field",
      controlClass: "slraf-input",
    }),
    textField({
      id: "slraf_affiliate_bank_account_number_input",
      name: "bank_account_number",
      label: "Nomor rekening",
      value: draft.bank_account_number ?? "",
      placeholder: "Hanya angka",
      inputmode: "numeric",
      autocomplete: "off",
    }),
    textField({
      id: "slraf_affiliate_bank_account_name_input",
      name: "bank_account_name",
      label: "Atas nama rekening",
      value: draft.bank_account_name ?? "",
      placeholder: "Sesuai buku tabungan",
      autocomplete: "off",
    }),
  );
  bankGroup.append(bankGrid, textNode("p", "slraf-field-note", storedBank
    ? "Rekening tujuan transfer komisi. Rekening yang sudah tersimpan bisa diganti, tapi tidak bisa dikosongkan."
    : "Rekening tujuan transfer komisi. Boleh dikosongkan; marketing juga bisa mengisinya sendiri di Profil. Bila diisi, ketiganya wajib."));

  const linkGroup = formGroup("slraf_affiliate_link_group", "Link marketing");
  const referralField = textField({
    id: "slraf_affiliate_referral_code_input",
    name: "referral_code",
    label: "URL marketing",
    value: draft.referral_code ?? "",
    placeholder: "Contoh: joko_santoso",
    mono: true,
    autocomplete: "off",
  });
  const preview = textNode("p", "slraf-field-note", "");
  preview.id = "slraf_affiliate_url_preview";
  const renderPreview = (value) => {
    const url = sellerAffiliateService.landingUrl(value, showroomSlug);
    if (!url) {
      preview.replaceChildren(document.createTextNode("Link marketing tampil di sini setelah URL diisi."));
      return;
    }
    preview.replaceChildren(
      document.createTextNode(isEdit ? "Link setelah disimpan: " : "Link marketing: "),
      textNode("span", "is-mono", url.replace(/^https?:\/\//, "")),
    );
  };
  renderPreview(draft.referral_code ?? "");
  const referralInput = referralField.querySelector("input");
  // Kolom langsung menampilkan URL yang akan disimpan (huruf kecil, spasi
  // menjadi garis bawah, karakter lain dibuang), jadi tidak ada perubahan
  // diam-diam saat disimpan. Listener ini terpasang di input sendiri, jadi
  // berjalan sebelum listener form membaca nilainya.
  referralInput?.addEventListener("input", () => {
    const raw = referralInput.value;
    const cleaned = sellerAffiliateService.typingSlug(raw);
    if (cleaned !== raw) {
      const caret = referralInput.selectionStart ?? raw.length;
      const caretAfter = sellerAffiliateService.typingSlug(raw.slice(0, caret)).length;
      referralInput.value = cleaned;
      referralInput.setSelectionRange?.(caretAfter, caretAfter);
    }
    renderPreview(referralInput.value);
  });
  referralField.append(preview);

  if (!checkingSlug && slugState && slugState.is_available === false) {
    const slugError = textNode("p", "slraf-field-error", slugState.message || "URL marketing ini sudah dipakai.");
    slugError.id = "slraf_affiliate_slug_taken_error";
    slugError.setAttribute("role", "alert");
    referralField.append(slugError);
  }
  referralField.append(textNode("p", "slraf-field-note", isEdit
    ? "Huruf kecil, angka, garis bawah, dan tanda minus; spasi otomatis menjadi garis bawah. Tidak boleh sama dengan marketing lain."
    : "Huruf kecil, angka, garis bawah, dan tanda minus; spasi otomatis menjadi garis bawah. Tidak boleh sama dengan marketing lain. Link bisa langsung dibagikan setelah disimpan."));
  linkGroup.append(referralField);

  // Link yang sedang dipakai (tersimpan), bukan isian yang belum disimpan.
  if (isEdit && affiliate?.referral_code) {
    const savedUrl = sellerAffiliateService.landingUrl(affiliate.referral_code, showroomSlug);
    const box = node("div", "slraf_affiliate_landing_box", "slraf-link-box");
    const boxActions = node("div", "slraf_affiliate_landing_actions", "slraf-link-box-actions");
    boxActions.append(
      quietButton({ id: "slraf_affiliate_open_landing_button", label: "Buka halaman", icon: "globe", onClick: () => onOpenLanding?.(affiliate) }),
      quietButton({ id: "slraf_affiliate_copy_link_button", label: "Salin link", icon: "link", onClick: () => onCopyLanding?.(affiliate) }),
    );
    box.append(
      textNode("p", "slraf-field-note", "Link yang sedang dipakai"),
      textNode("p", "slraf-link-box-url", savedUrl.replace(/^https?:\/\//, "")),
      boxActions,
    );
    linkGroup.append(box);
  }

  const passwordGroup = formGroup("slraf_affiliate_password_group", isEdit ? "Ganti password" : "Password login");
  const passwordGrid = node("div", "slraf_affiliate_password_grid", "slraf-grid2");
  passwordGrid.append(
    passwordField({
      id: "slraf_affiliate_password_input",
      name: "password",
      label: isEdit ? "Password baru (opsional)" : "Password",
      value: draft.password ?? "",
      placeholder: isEdit ? "Kosongkan bila tidak diganti" : "Minimal 6 karakter",
    }),
    passwordField({
      id: "slraf_affiliate_password_confirmation_input",
      name: "password_confirmation",
      label: "Konfirmasi password",
      value: draft.password_confirmation ?? "",
      placeholder: "Ulangi password",
    }),
  );
  passwordGroup.append(passwordGrid);
  if (isEdit) {
    passwordGroup.append(textNode("p", "slraf-field-note", "Isi hanya bila ingin mengganti password login marketing ini."));
  }

  form.append(identityGroup, bankGroup, linkGroup, passwordGroup);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    onSubmit?.({
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      referral_code: String(formData.get("referral_code") ?? "").trim(),
      phone_number: String(formData.get("phone_number") ?? "").trim(),
      status: String(formData.get("status") ?? "active"),
      password: String(formData.get("password") ?? ""),
      password_confirmation: String(formData.get("password_confirmation") ?? ""),
      bank_type: String(formData.get("bank_type") ?? "").trim(),
      bank_account_number: String(formData.get("bank_account_number") ?? "").trim(),
      bank_account_name: String(formData.get("bank_account_name") ?? "").trim(),
      // Hanya untuk pemeriksaan di halaman (tidak dikirim ke server).
      stored_bank: storedBank,
    });
  });
  form.addEventListener("input", () => onDraftChange?.(collectFormDraft(form)));
  form.addEventListener("change", () => onDraftChange?.(collectFormDraft(form)));

  const actions = node("div", "slraf_affiliate_actions_section", isEdit ? "slraf-modal-actions has-two" : "slraf-modal-actions");
  if (isEdit) {
    const newButton = Button({
      id: "slraf_affiliate_new_button",
      label: "Marketing baru",
      variant: "ghost",
      disabled: saving,
      onClick: () => onCreateNew?.(),
    });
    newButton.classList.add("slrs-btn-quiet", "slraf-main-btn");
    newButton.prepend(createIcon("plus", { className: "h-4 w-4" }));
    actions.append(newButton);
  }
  const submitButton = Button({
    id: "slraf_affiliate_submit_button",
    label: saving ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Buat marketing",
    disabled: saving,
    onClick: () => form.requestSubmit(),
  });
  submitButton.classList.add("slraf-main-btn");
  actions.append(submitButton);
  form.append(actions);

  wrap.append(form);
  return wrap;
}

function formGroup(id, title) {
  const group = node("div", id, "slraf-group");
  const heading = textNode("h3", "slraf-group-title", title);
  heading.id = `${id}_title`;
  group.setAttribute("role", "group");
  group.setAttribute("aria-labelledby", heading.id);
  group.append(heading);
  return group;
}

function textField({ id, name, label, value = "", type = "text", placeholder = "", note = "", mono = false, autocomplete = "", inputmode = "" }) {
  const wrap = document.createElement("label");
  wrap.className = "slraf-field";
  wrap.append(document.createTextNode(label));
  const input = document.createElement("input");
  input.id = id;
  input.name = name;
  input.type = type;
  input.value = value ?? "";
  input.placeholder = placeholder;
  input.className = mono ? "slraf-input is-mono" : "slraf-input";
  if (autocomplete) {
    input.autocomplete = autocomplete;
  }
  if (inputmode) {
    input.setAttribute("inputmode", inputmode);
  }
  wrap.append(input);
  if (note) {
    wrap.append(textNode("span", "slraf-field-note", note));
  }
  return wrap;
}

function selectField({ id, name, label, value, options }) {
  const wrap = document.createElement("label");
  wrap.className = "slraf-field";
  wrap.append(document.createTextNode(label));
  const select = document.createElement("select");
  select.id = id;
  select.name = name;
  select.className = "slraf-input";
  options.forEach(([optionValue, optionLabel]) => {
    const option = document.createElement("option");
    option.value = optionValue;
    option.textContent = optionLabel;
    option.selected = String(value) === optionValue;
    select.append(option);
  });
  wrap.append(select);
  return wrap;
}

function passwordField({ id = "", name = "", label = "", value = "", placeholder = "" } = {}) {
  const wrap = document.createElement("label");
  wrap.className = "slraf-field";
  wrap.append(document.createTextNode(label));

  const control = document.createElement("span");
  control.className = "slraf-pass";

  const input = document.createElement("input");
  input.id = id;
  input.name = name;
  input.type = "password";
  input.autocomplete = "new-password";
  input.className = "slraf-input";
  input.value = value ?? "";
  input.placeholder = placeholder;

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.id = `${id}_toggle_button`;
  toggle.className = "slraf-pass-toggle";
  const setToggle = (visible) => {
    const text = `${visible ? "Sembunyikan" : "Lihat"} ${label.toLowerCase()}`;
    toggle.replaceChildren(createIcon(visible ? "eyeSlash" : "eye", { className: "h-4 w-4" }));
    toggle.setAttribute("aria-label", text);
    toggle.title = text;
  };
  setToggle(false);
  toggle.addEventListener("click", () => {
    const visible = input.type === "text";
    input.type = visible ? "password" : "text";
    setToggle(!visible);
  });

  control.append(input, toggle);
  wrap.append(control);
  return wrap;
}

function collectFormDraft(form) {
  const formData = new FormData(form);
  return {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    referral_code: String(formData.get("referral_code") ?? ""),
    phone_number: String(formData.get("phone_number") ?? ""),
    status: String(formData.get("status") ?? "active"),
    password: String(formData.get("password") ?? ""),
    password_confirmation: String(formData.get("password_confirmation") ?? ""),
    bank_type: String(formData.get("bank_type") ?? ""),
    bank_account_number: String(formData.get("bank_account_number") ?? ""),
    bank_account_name: String(formData.get("bank_account_name") ?? ""),
  };
}

/** Daftar bank dari Master Bank (dimuat rute seller.affiliates). */
function masterBanks() {
  const master = sellerState.snapshot("masterBank", null);
  return Array.isArray(master?.data?.banks) ? master.data.banks : [];
}

/** "BCA · 1234567890 · a.n. Budi", atau "" bila rekening belum lengkap. */
function affiliateBankLine(affiliate) {
  return bankAccountLine(affiliate, masterBanks());
}

/**
 * Rekening komisi di form pemilik: boleh kosong ketiganya; bila salah satu
 * diisi ketiganya wajib; rekening tersimpan tidak bisa dikosongkan. Sama
 * dengan aturan server (BankAccountInput).
 */
function affiliateBankError(payload) {
  const bank = String(payload.bank_type ?? "").trim();
  const number = String(payload.bank_account_number ?? "").trim();
  const name = String(payload.bank_account_name ?? "").trim();
  if (!bank && !number && !name) {
    return payload.stored_bank ? "Rekening yang sudah tersimpan tidak bisa dikosongkan. Isi Bank, Nomor rekening, dan Atas nama rekening." : "";
  }
  if (!bank) {
    return "Pilih bank rekening marketing.";
  }
  if (!number) {
    return "Nomor rekening wajib diisi.";
  }
  const numberError = accountNumberError("Nomor rekening", number);
  if (numberError) {
    return numberError;
  }
  if (!name) {
    return "Atas nama rekening wajib diisi.";
  }
  if (name.length > BANK_ACCOUNT_NAME_MAX) {
    return `Atas nama rekening maksimal ${BANK_ACCOUNT_NAME_MAX} karakter.`;
  }
  return "";
}

function filterAffiliates(affiliates, query) {
  const keyword = String(query.keyword ?? "").trim().toLowerCase();
  const status = String(query.status ?? "");
  return affiliates.filter((affiliate) => {
    const statusMatch = !status || affiliate.status === status;
    const keywordMatch = !keyword || affiliateSearchText(affiliate).includes(keyword);
    return statusMatch && keywordMatch;
  });
}

function affiliateSearchText(affiliate) {
  return [
    affiliate?.user?.name,
    affiliate?.name,
    affiliate?.user?.email,
    affiliate?.email,
    affiliate?.phone_number,
    affiliate?.user?.phone_number,
    affiliate?.referral_code,
  ].filter(Boolean).join(" ").toLowerCase();
}

function affiliateName(affiliate) {
  return affiliate?.user?.name || affiliate?.name || `Marketing #${affiliate?.id ?? "-"}`;
}

function affiliateContact(affiliate) {
  return [
    affiliate?.user?.email || affiliate?.email,
    affiliate?.phone_number || affiliate?.user?.phone_number,
  ].filter(Boolean).join(" · ") || "Kontak belum lengkap";
}

function upsertAffiliate(affiliate) {
  if (!affiliate?.id) {
    return;
  }

  const current = appStore.get("working.sellerAffiliates.affiliates.data", null) ?? { affiliates: [], meta: {} };
  const affiliates = Array.isArray(current.affiliates) ? [...current.affiliates] : [];
  const index = affiliates.findIndex((item) => Number(item.id) === Number(affiliate.id));
  if (index >= 0) {
    affiliates[index] = { ...affiliates[index], ...affiliate };
  } else {
    affiliates.unshift(affiliate);
  }

  appStore.patchState("working.sellerAffiliates.affiliates", {
    data: {
      ...current,
      affiliates,
      meta: {
        ...(current.meta ?? {}),
        total: affiliates.length,
      },
    },
    hydratedAt: Date.now(),
  }, "seller-affiliates:local-upsert");
}

function syncAffiliateSnapshot() {
  const workingPayload = appStore.get("working.sellerAffiliates.affiliates.data", { affiliates: [], meta: {} }) ?? { affiliates: [], meta: {} };
  // Salinan di browser ikut diganti. Tanpa ini, memuat ulang halaman dalam
  // 2 menit setelah menyimpan menampilkan data sebelum disimpan.
  writePreloadSnapshot("seller", "affiliates", workingPayload, {
    ttl: 120,
    version: "seller-affiliates-v1",
    source: "seller-affiliates:snapshot-sync",
  });
}

function summarizeMetrics(affiliates) {
  const totals = affiliates.reduce((carry, affiliate) => ({
    clicks: carry.clicks + numberValue(affiliate.click_count ?? affiliate.total_clicks ?? affiliate.clicks_count),
    leads: carry.leads + numberValue(affiliate.lead_count ?? affiliate.total_leads ?? affiliate.prospect_count ?? affiliate.prospects_count),
    commission: carry.commission + numberValue(affiliate.total_commission ?? affiliate.commission_total ?? affiliate.settlement_total ?? affiliate.total_settlement),
  }), { clicks: 0, leads: 0, commission: 0 });

  return {
    ...totals,
    commission: new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(totals.commission),
  };
}

function ensureRuntime() {
  if (!appStore.get(`runtime.${RUNTIME_KEY}`, null)) {
    appStore.patchState(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME, "seller-affiliates:runtime-init");
  }
}

function runtimeState() {
  return appStore.get(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME) ?? DEFAULT_RUNTIME;
}

function setRuntime(patch = {}) {
  appStore.patchState(`runtime.${RUNTIME_KEY}`, {
    ...runtimeState(),
    ...patch,
  }, "seller-affiliates:runtime");
}

function runtimeReset() {
  setRuntime({
    saving: false,
    checkingSlug: false,
    copyId: null,
    togglingId: null,
    error: "",
    slugState: null,
  });
}

function buildPath({ affiliateId = "", mode = "" } = {}) {
  const params = new URLSearchParams();

  if (affiliateId) {
    params.set("affiliate_id", String(affiliateId));
  }

  if (mode) {
    params.set("mode", mode);
  }

  const query = params.toString();
  return query ? `/seller/affiliates?${query}` : "/seller/affiliates";
}

function currentMode(context) {
  const mode = String(context?.query?.mode ?? "");
  if (mode === "create" || mode === "edit" || mode === "detail") {
    return mode;
  }

  return context?.query?.affiliate_id ? "detail" : "list";
}

function validateAffiliatePayload(payload, mode) {
  if (!String(payload.name ?? "").trim()) {
    return "Nama marketing wajib diisi.";
  }
  if (!String(payload.email ?? "").trim()) {
    return "Email login marketing wajib diisi.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(payload.email ?? "").trim())) {
    return "Email login marketing harus berupa alamat email yang benar.";
  }
  if (!String(payload.referral_code ?? "").trim()) {
    return "URL marketing wajib diisi.";
  }
  if (!String(payload.phone_number ?? "").trim()) {
    return "Nomor WhatsApp marketing wajib diisi.";
  }
  const phoneError = phoneNumberError("Nomor WhatsApp marketing", payload.phone_number);
  if (phoneError) {
    return phoneError;
  }
  const bankError = affiliateBankError(payload);
  if (bankError) {
    return bankError;
  }

  const password = String(payload.password ?? "");
  const confirmation = String(payload.password_confirmation ?? "");
  if (mode === "create" && !password) {
    return "Password marketing wajib diisi saat membuat akun.";
  }
  if (password && password.length < 6) {
    return "Password marketing minimal 6 karakter.";
  }
  if ((password || confirmation) && password !== confirmation) {
    return "Konfirmasi password marketing tidak sama.";
  }

  return "";
}

function numberValue(value) {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? number : 0;
}

function node(tagName, id, className) {
  const element = document.createElement(tagName);
  if (id) {
    element.id = id;
  }
  element.className = className;
  return element;
}

function textNode(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  element.textContent = text ?? "";
  return element;
}

/** parts: teks biasa atau [tag, teks], mis. [["strong", "Klik"], " tercatat ..."]. */
function richText(parts, tagName = "p") {
  const element = document.createElement(tagName);
  parts.forEach((part) => {
    element.append(Array.isArray(part) ? textNode(part[0], "", part[1]) : document.createTextNode(part));
  });
  return element;
}

/**
 * render() membuat ulang seluruh halaman; kembalikan fokus ke kontrol yang
 * sama (misalnya tombol saringan yang baru diklik) supaya pengguna keyboard
 * tidak terlempar ke awal halaman.
 */
function captureFocus(root) {
  const active = document.activeElement;
  if (!active || !active.id || !root.contains(active)) {
    return null;
  }
  return {
    id: active.id,
    start: typeof active.selectionStart === "number" ? active.selectionStart : null,
    end: typeof active.selectionEnd === "number" ? active.selectionEnd : null,
  };
}

function restoreFocus(root, focus) {
  if (!focus) {
    return;
  }
  const target = root.querySelector(`#${CSS.escape(focus.id)}`);
  if (!target || target === document.activeElement) {
    return;
  }
  target.focus({ preventScroll: true });
  if (focus.start !== null && typeof target.setSelectionRange === "function") {
    try {
      target.setSelectionRange(focus.start, focus.end ?? focus.start);
    } catch {
      // input type="search"/"email" tertentu tidak mendukung seleksi.
    }
  }
}
