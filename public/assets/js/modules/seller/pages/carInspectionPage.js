import { createPageLifecycle } from "../../../core/lifecycle.js";
import { inspectionsResource } from "../../../resources/inspectionsResource.js";
import { appStore } from "../../../state/store.js";
import { Button } from "../../../ui/primitives/button.js";
import { Skeleton } from "../../../ui/primitives/skeleton.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { sellerState } from "../state/sellerState.js";
import { SellerInspectionItemsList } from "../components/sellerInspectionItemsList.js";
import { SellerInspectionReportPanel } from "../components/sellerInspectionReportPanel.js";
import { CarPageHeader } from "../components/sellerCarPageHeader.js";
import { ensureCarInspectionStyle } from "../components/sellerCarInspectionStyle.js";

const RUNTIME_KEY = "sellerCarInspection";
// summaryDraft dulunya lewat appStore (lihat DEFAULT_RUNTIME/setRuntime di bawah), tapi setRuntime()
// memicu appStore.patchState() yang di-subscribe SEMUA halaman lewat createPageLifecycle -- setiap
// keystroke di textarea "Catatan ringkas" jadi memicu root.replaceChildren() dan menghancurkan
// elemen yang sedang fokus (persis pola yang sudah diperbaiki di showroomPage.js/customDomainDraft).
// Draft-nya sekarang variabel modul biasa di luar store, sama seperti pola itu.
let summaryDraftValue = null;
let pendingNotesDrafts = new Map();

const DEFAULT_RUNTIME = {
  creating: false,
  publishing: false,
  savingDraft: false,
  savingSummary: false,
  busyItemId: null,
  itemDrafts: {},
  dirty: false,
  error: "",
  notice: "",
};

export function SellerCarInspectionPage() {
  let root = null;
  let unsubscribe = null;

  return createPageLifecycle({
    mount({ router, params }) {
      ensureRuntime();
      summaryDraftValue = null;
      pendingNotesDrafts = new Map();
      ensureCarInspectionStyle();
      root = document.createElement("div");
      root.id = "slrinsp_car_page";
      root.className = "slrs slrci-page";
      root.setAttribute("data-ds", "seller.inspection.car-page");
      render(root, router, params);
      return root;
    },
    hydrate({ router, params }) {
      syncDraftsFromReport();
      render(root, router, params);
    },
    bindEvents({ router, params }) {
      unsubscribe = appStore.subscribe(() => render(root, router, params));
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
      pendingNotesDrafts = new Map();
      appStore.destroyRuntimeState(RUNTIME_KEY);
    },
  });
}

function render(root, router, params) {
  if (!root) {
    return;
  }

  const carId = params.id;
  const carNode = appStore.get("working.sellerCarInspection.car", null);
  const templatesNode = appStore.get("working.sellerCarInspection.templates", null);
  const reportNode = appStore.get("working.sellerCarInspection.report", null);
  const car = carNode?.data ?? sellerState.working("sellerCarInspection", "car", null);
  const templates = templatesNode?.data ?? sellerState.working("sellerCarInspection", "templates", []);
  const rawReport = reportNode?.data ?? sellerState.working("sellerCarInspection", "report", null);
  const report = currentMasterReport(rawReport, car);
  const hasHydrated = Boolean(carNode?.hydratedAt) && Boolean(templatesNode?.hydratedAt) && Boolean(reportNode?.hydratedAt);
  const runtime = runtimeState();
  const title = car
    ? [car.brand_name, car.model_name, car.sub_model_name].filter(Boolean).join(" ")
    : "Inspeksi Mobil";

  const notice = message("ok", runtime.notice);
  const error = message("bad", runtime.error);
  const backPath = isAdminCarsPath() ? "/admin/cars" : "/seller/cars";
  const header = CarPageHeader({
    id: "slrinsp_car_header",
    backId: "slrinsp_back_to_cars_button",
    kicker: "Inspeksi mobil",
    title,
    onBack: () => router?.navigate(backPath),
  });

  if (!hasHydrated) {
    root.replaceChildren(header, Skeleton({ lines: 10 }));
    return;
  }

  if (!car) {
    root.replaceChildren(header, infoCard("slrinsp_car_missing_section", "Mobil tidak ditemukan", "Buka inspeksi dari daftar mobil di Katalog."));
    return;
  }

  const body = document.createElement("div");
  body.className = "slrci-groups";
  const inspectionItems = buildInspectionItems(templates, report, runtime.itemDrafts);
  const progress = inspectionProgress(inspectionItems);

  if (templates.length) {
    body.append(SellerInspectionReportPanel({
      car,
      report,
      summaryDraft: summaryDraftValue ?? report?.summary_notes ?? "",
      progress,
      publishing: runtime.publishing,
      savingDraft: runtime.savingDraft,
      savingSummary: runtime.savingSummary,
      onPublish: () => publishReport(carId, report),
      onSaveDraft: () => saveInspectionDraft(carId, report, templates),
      onSummaryChange: (value) => { summaryDraftValue = value; },
      onSummarySave: () => saveSummary(report),
    }));

    body.append(SellerInspectionItemsList({
      items: inspectionItems,
      busyItemId: runtime.busyItemId,
      onStatusChange: (item, status) => updateItemDraft(item, { result_status: status }),
      onNotesChange: (item, notes) => queueItemNoteDraft(item, notes),
    }));
  } else {
    body.append(masterBlockedState());
  }

  root.replaceChildren(
    header,
    notice,
    error,
    body,
    templates.length
      ? saveBar({
          progress,
          dirty: runtime.dirty || (summaryDraftValue !== null && summaryDraftValue !== (report?.summary_notes ?? "")),
          saved: Boolean(report?.id),
          saving: runtime.savingDraft,
          disabled: runtime.publishing,
          onClick: () => saveInspectionDraft(carId, report, templates),
        })
      : document.createDocumentFragment()
  );
}

/** Bilah simpan di bawah halaman: jumlah item terisi + status simpan + tombol. */
function saveBar({ progress = {}, dirty = false, saved = false, saving = false, disabled = false, onClick = null } = {}) {
  const bar = document.createElement("section");
  bar.id = "slrinsp_floating_save_section";
  bar.className = dirty ? "slrci-savebar is-dirty" : "slrci-savebar";
  const status = document.createElement("p");
  status.id = "slrinsp_save_status";
  status.className = "slrci-savebar-status";
  const count = document.createElement("strong");
  count.textContent = `${Number(progress.completed || 0).toLocaleString("id-ID")}/${Number(progress.total || 0).toLocaleString("id-ID")} item terisi`;
  const state = document.createElement("span");
  state.textContent = dirty ? "Belum disimpan" : saved ? "Tersimpan" : "Belum ada yang disimpan";
  status.append(count, state);

  const button = Button({
    label: saving ? "Menyimpan..." : "Simpan Inspeksi",
    disabled: saving || disabled,
    onClick,
  });
  button.id = "slrinsp_floating_save_button";
  bar.append(status, button);
  return bar;
}

async function publishReport(carId, report) {
  const templates = sellerState.working("sellerCarInspection", "templates", []) ?? [];
  const runtime = runtimeState();
  const car = sellerState.working("sellerCarInspection", "car", null);
  const currentReport = currentMasterReport(report ?? sellerState.working("sellerCarInspection", "report", null), car);
  const items = buildInspectionItems(templates, currentReport, runtime.itemDrafts);
  const progress = inspectionProgress(items);

  if (progress.completed < progress.total) {
    const message = "Lengkapi semua item sebelum diterbitkan.";
    setRuntime({ error: message });
    showToast(message, { type: "error" });
    return;
  }

  setRuntime({ publishing: true, error: "", notice: "" });

  try {
    const saved = runtime.dirty ? await persistInspectionDraft(carId, currentReport, templates) : currentReport;
    if (!saved?.id) {
      throw new Error("Simpan inspeksi terlebih dahulu.");
    }
    await publishSavedReport(carId, saved, {
      notice: "Inspeksi berhasil diterbitkan.",
      toast: "Inspeksi berhasil diterbitkan.",
    });
  } catch (error) {
    const message = error?.message ?? "Inspeksi gagal diterbitkan.";
    setRuntime({ publishing: false, error: message });
    showToast(message, { type: "error" });
  }
}

async function saveInspectionDraft(carId, report, templates) {
  let draftSaved = false;
  setRuntime({ savingDraft: true, publishing: true, error: "", notice: "" });

  try {
    const updated = await persistInspectionDraft(carId, report, templates);
    draftSaved = true;
    setReport(updated, { syncDrafts: false });
    syncCarInspectionSummary("partial");
    await publishSavedReport(carId, updated, {
      notice: "Inspeksi berhasil disimpan.",
      toast: "Inspeksi berhasil disimpan.",
    });
  } catch (error) {
    const message = error?.message ?? "Inspeksi gagal disimpan.";
    setRuntime({ savingDraft: false, publishing: false, dirty: draftSaved ? false : runtimeState().dirty, error: message });
    showToast(message, { type: "error" });
  }
}

async function publishSavedReport(carId, report, { notice, toast } = {}) {
  const runtime = runtimeState();
  const templates = sellerState.working("sellerCarInspection", "templates", []) ?? [];
  const items = buildInspectionItems(templates, report, runtime.itemDrafts);
  const progress = inspectionProgress(items);

  if (progress.completed < progress.total) {
    throw new Error("Pilihan tersimpan. Lengkapi semua item agar inspeksi tampil di halaman pembeli.");
  }

  if (!report?.id) {
    throw new Error("Simpan inspeksi terlebih dahulu.");
  }

  const updated = await inspectionsResource.updateReport(report.id, {
    report_status: "published",
    summary_notes: summaryDraftValue ?? report.summary_notes ?? null,
  });
  setReport(updated);
  syncCarInspectionSummary("completed");
  setRuntime({
    savingDraft: false,
    publishing: false,
    dirty: false,
    notice: notice ?? "Inspeksi berhasil diterbitkan.",
  });
  showToast(toast ?? "Inspeksi berhasil diterbitkan.", { type: "success" });
  return updated;
}

async function persistInspectionDraft(carId, report, templates) {
  const runtime = runtimeState();
  const drafts = draftsWithPendingNotes(runtime.itemDrafts ?? {});
  const selected = templates
    .map((template) => draftPayloadForTemplate(template, drafts[String(template.id)]))
    .filter(Boolean);

  if (!report?.id) {
    if (!selected.length) {
      throw new Error("Pilih minimal satu kondisi sebelum menyimpan.");
    }

    return inspectionsResource.createReport(carId, {
      report_status: "draft",
      summary_notes: summaryDraftValue ?? null,
      inspected_at: sqlDateTimeNow(),
      items: selected,
    });
  }

  let updated = report;
  for (const template of templates) {
    const draft = drafts[String(template.id)];
    if (!draft?.dirty || !draft.result_status) {
      continue;
    }

    const payload = draftPayloadForTemplate(template, draft);
    updated = draft.itemId
      ? await inspectionsResource.updateItem(updated.id, draft.itemId, payload)
      : await inspectionsResource.createItem(updated.id, payload);
  }

  if ((summaryDraftValue ?? "") !== (updated.summary_notes ?? "") && summaryDraftValue !== null) {
    updated = await inspectionsResource.updateReport(updated.id, {
      report_status: updated.report_status ?? "draft",
      summary_notes: summaryDraftValue ?? "",
    });
  }

  return updated;
}

async function saveSummary(report) {
  if (!report?.id) {
    return;
  }

  setRuntime({ savingSummary: true, error: "", notice: "" });

  try {
    const updated = await inspectionsResource.updateReport(report.id, {
      summary_notes: summaryDraftValue ?? "",
    });
    setReport(updated);
    setRuntime({ savingSummary: false, dirty: hasDirtyItemDrafts(), notice: "Catatan inspeksi berhasil disimpan." });
    showToast("Catatan inspeksi berhasil disimpan.", { type: "success" });
  } catch (error) {
    const message = error?.message ?? "Catatan gagal disimpan.";
    setRuntime({ savingSummary: false, error: message });
    showToast(message, { type: "error" });
  }
}

function setReport(report, { syncDrafts = true } = {}) {
  appStore.patchState("working.sellerCarInspection.report", {
    data: report,
    hydratedAt: Date.now(),
  }, "seller:inspection-report");
  if (syncDrafts) {
    syncDraftsFromReport(report, { force: true });
  }
}

function syncCarInspectionSummary(status) {
  const current = sellerState.working("sellerCarInspection", "car", null);
  if (!current) {
    return;
  }

  appStore.patchState("working.sellerCarInspection.car", {
    data: { ...current, inspection_summary_status: status },
    hydratedAt: Date.now(),
  }, "seller:inspection-car-summary");

  patchSellerCarCollections(current.id, status);
}

function patchSellerCarCollections(carId, status) {
  const syncTargets = [
    {
      path: "working.sellerCars.cars",
      build: (current) => ({
        ...current,
        data: {
          ...current?.data,
          cars: (current?.data?.cars ?? []).map((car) => (
            Number(car.id) === Number(carId)
              ? { ...car, inspection_summary_status: status }
              : car
          )),
        },
        hydratedAt: Date.now(),
      }),
    },
    {
      path: "snapshot.seller.cars",
      build: (current) => ({
        ...current,
        data: {
          ...current?.data,
          cars: (current?.data?.cars ?? []).map((car) => (
            Number(car.id) === Number(carId)
              ? { ...car, inspection_summary_status: status }
              : car
          )),
        },
        fetchedAt: Date.now(),
        ttl: current?.ttl ?? 120,
        version: current?.version ?? "seller-cars-v1",
        stale: false,
      }),
    },
  ];

  syncTargets.forEach(({ path, build }) => {
    const current = appStore.get(path, null);
    const cars = current?.data?.cars ?? [];

    if (!cars.length) {
      return;
    }

    appStore.patchState(path, build(current), "seller:inspection-car-list-sync");
  });
}

function message(tone, text) {
  const node = document.createElement("p");
  node.className = `slrci-msg is-${tone}`;
  node.setAttribute("role", tone === "bad" ? "alert" : "status");
  node.textContent = text;
  node.hidden = !text;
  return node;
}

function infoCard(id, titleText, text) {
  const section = document.createElement("section");
  section.id = id;
  section.className = "slrs-card slrci-card";
  const title = document.createElement("h2");
  title.className = "slrci-title";
  title.textContent = titleText;
  const note = document.createElement("p");
  note.className = "slrci-hint";
  note.textContent = text;
  section.append(title, note);
  return section;
}

function ensureRuntime() {
  if (!appStore.get(`runtime.${RUNTIME_KEY}`, null)) {
    appStore.patchState(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME, "seller:inspection-runtime-init");
  }
}

function runtimeState() {
  return appStore.get(`runtime.${RUNTIME_KEY}`, DEFAULT_RUNTIME) ?? DEFAULT_RUNTIME;
}

function setRuntime(patch = {}) {
  appStore.patchState(`runtime.${RUNTIME_KEY}`, {
    ...runtimeState(),
    ...patch,
  }, "seller:inspection-runtime");
}

function syncDraftsFromReport(reportOverride = null, { force = false } = {}) {
  const runtime = runtimeState();
  if (runtime.dirty && !force) {
    return;
  }
  const car = sellerState.working("sellerCarInspection", "car", null);
  const report = currentMasterReport(reportOverride ?? sellerState.working("sellerCarInspection", "report", null), car);
  const drafts = {};
  (report?.items ?? []).forEach((item) => {
    drafts[String(item.template_id)] = {
      itemId: item.id,
      result_status: item.result_status ?? "",
      notes: item.notes ?? "",
      dirty: false,
    };
  });

  if (summaryDraftValue === null || force) {
    summaryDraftValue = null;
  }

  if (force) {
    pendingNotesDrafts = new Map();
  }

  setRuntime({
    itemDrafts: drafts,
    dirty: false,
  });
}

function updateItemDraft(item, patch = {}) {
  const templateId = String(item.template_id ?? item.template?.id ?? "");
  if (!templateId) {
    return;
  }

  const current = runtimeState();
  const previous = current.itemDrafts?.[templateId] ?? {};
  setRuntime({
    itemDrafts: {
      ...(current.itemDrafts ?? {}),
      [templateId]: {
        itemId: item.id ?? previous.itemId ?? null,
        result_status: previous.result_status ?? "",
        notes: previous.notes ?? "",
        ...patch,
        dirty: true,
      },
    },
    dirty: true,
    error: "",
    notice: "",
  });
}

function queueItemNoteDraft(item, notes) {
  const templateId = String(item?.template_id ?? item?.template?.id ?? "");
  if (!templateId) {
    return;
  }

  // Catatan diketik langsung oleh user. Jangan patch appStore pada setiap
  // karakter karena subscriber halaman akan replaceChildren() dan memutus
  // input yang sedang aktif. Nilai ini digabungkan ke payload saat user
  // menekan Simpan Inspeksi.
  pendingNotesDrafts.set(templateId, String(notes ?? ""));
}

function draftsWithPendingNotes(drafts = {}) {
  const next = { ...drafts };
  pendingNotesDrafts.forEach((notes, templateId) => {
    next[templateId] = {
      ...(next[templateId] ?? {}),
      notes,
      dirty: true,
    };
  });
  return next;
}

function buildInspectionItems(templates = [], report = null, drafts = {}) {
  const byTemplate = new Map((report?.items ?? []).map((item) => [Number(item.template_id), item]));
  return templates.map((template) => {
    const existing = byTemplate.get(Number(template.id));
    const draft = drafts[String(template.id)] ?? {};
    const pendingNote = pendingNotesDrafts.get(String(template.id));
    return {
      ...(existing ?? {}),
      id: existing?.id ?? null,
      template_id: template.id,
      item_name_snapshot: existing?.item_name_snapshot ?? template.item_name,
      result_status: draft.result_status ?? existing?.result_status ?? "",
      description: existing?.description ?? template.description ?? "",
      notes: pendingNote ?? draft.notes ?? existing?.notes ?? "",
      template,
    };
  });
}

function inspectionProgress(items = []) {
  const total = items.length;
  const completed = items.filter((item) => ["good", "fair", "bad", "not_available"].includes(item.result_status)).length;
  return {
    total,
    completed,
    good: items.filter((item) => item.result_status === "good").length,
    fair: items.filter((item) => item.result_status === "fair").length,
    bad: items.filter((item) => item.result_status === "bad").length,
    notAvailable: items.filter((item) => item.result_status === "not_available").length,
  };
}

function draftPayloadForTemplate(template, draft) {
  if (!draft?.result_status) {
    return null;
  }

  return {
    template_id: Number(template.id),
    result_status: draft.result_status,
    description: template.description ?? null,
    notes: draft.notes ?? null,
  };
}

function hasDirtyItemDrafts() {
  return Object.values(runtimeState().itemDrafts ?? {}).some((draft) => Boolean(draft?.dirty));
}

function sqlDateTimeNow() {
  return new Date().toISOString().slice(0, 19).replace("T", " ");
}

function currentMasterReport(report, car) {
  if (!report || !car) {
    return null;
  }

  if (report.is_current_master === true) {
    return report;
  }

  return null;
}

function masterBlockedState() {
  return infoCard(
    "slrinsp_master_blocked_section",
    "Master Inspeksi belum dibuat",
    "Pemilik showroom perlu membuat Master Inspeksi dulu sebelum inspeksi mobil ini bisa diisi.",
  );
}

function isAdminCarsPath() {
  return String(window.location.pathname ?? "").startsWith("/admin/cars/");
}
