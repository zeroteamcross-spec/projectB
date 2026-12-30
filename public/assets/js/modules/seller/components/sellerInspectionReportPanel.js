import { createIcon } from "../../../theme/iconRegistry.js";
import { Button } from "../../../ui/primitives/button.js";
import { Textarea } from "../../../ui/primitives/textarea.js";
import { ShowroomPill } from "./sellerShowroomView.js";
import { ensureCarInspectionStyle } from "./sellerCarInspectionStyle.js";

const SUMMARY_PILL = {
  not_checked: ["Belum dicek", "info"],
  partial: ["Sebagian", "warn"],
  completed: ["Selesai", "ok"],
};

/**
 * Kartu "Status inspeksi": berapa item sudah terisi (angka + bilah),
 * jumlah per kondisi, lalu Catatan ringkas. Tombol simpan ada di bilah
 * bawah halaman, jadi kartu ini tidak punya tombol sendiri.
 */
export function SellerInspectionReportPanel({
  car = null,
  report = null,
  summaryDraft = "",
  progress = { completed: 0, total: 0 },
  publishing = false,
  savingDraft = false,
  savingSummary = false,
  onPublish = null,
  onSaveDraft = null,
  onSummaryChange = null,
  onSummarySave = null,
} = {}) {
  ensureCarInspectionStyle();
  const section = document.createElement("section");
  section.id = "slrinsp_status_section";
  section.className = "slrs-card slrci-card";
  section.setAttribute("data-ds", "seller.inspection.status");

  const head = document.createElement("div");
  head.className = "slrci-head";
  const title = document.createElement("h2");
  title.className = "slrci-title";
  title.append(createIcon("clipboard"), document.createTextNode("Status inspeksi"));
  const [pillLabel, pillTone] = SUMMARY_PILL[car?.inspection_summary_status] ?? SUMMARY_PILL.not_checked;
  const pill = ShowroomPill(pillLabel, pillTone);
  pill.id = "slrinsp_summary_status";
  head.append(title, pill);
  section.append(head);

  section.append(progressBlock(progress));

  const counts = document.createElement("ul");
  counts.id = "slrinsp_status_counts";
  counts.className = "slrci-counts";
  counts.append(
    count("good", "Baik", progress.good),
    count("fair", "Kurang baik", progress.fair),
    count("bad", "Tidak baik", progress.bad),
    count("not_available", "Tidak tersedia", progress.notAvailable),
  );
  section.append(counts);

  const hint = document.createElement("p");
  hint.className = "slrci-hint";
  hint.textContent = "Pilih kondisi di setiap item, lalu tekan Simpan Inspeksi. Catatan boleh dikosongkan.";
  section.append(hint);

  if (report) {
    const summary = Textarea({
      name: "summary_notes",
      label: "Catatan ringkas",
      value: summaryDraft ?? report.summary_notes ?? "",
      placeholder: "Contoh: Unit siap jual, ada baret kecil di bumper belakang.",
    });
    summary.classList.add("slrci-summary");
    const summaryInput = summary.querySelector("textarea");
    if (summaryInput) {
      summaryInput.id = "slrinsp_summary_notes_input";
      summaryInput.rows = 3;
      summaryInput.addEventListener("input", (event) => onSummaryChange?.(event.target.value));
    }
    section.append(summary);

    // Tombol lama (simpan catatan / publish) tetap tersembunyi seperti
    // sebelumnya: Simpan Inspeksi di bilah bawah sudah menyimpan sekaligus
    // menerbitkan laporan.
    const actions = document.createElement("div");
    actions.id = "inspeksi_publish_report";
    actions.hidden = true;
    actions.style.display = "none";
    actions.setAttribute("aria-hidden", "true");
    const saveDraftButton = Button({ label: "Simpan Inspeksi", variant: "secondary", disabled: savingDraft || publishing, onClick: onSaveDraft });
    saveDraftButton.id = "slrinsp_save_draft_button";
    const saveSummaryButton = Button({ label: "Simpan catatan", variant: "secondary", disabled: savingSummary || publishing, onClick: onSummarySave });
    saveSummaryButton.id = "slrinsp_save_summary_button";
    const publishButton = Button({ label: "Terbitkan", disabled: publishing || report.report_status === "published", onClick: onPublish });
    publishButton.id = "slrinsp_publish_button";
    actions.append(saveDraftButton, saveSummaryButton, publishButton);
    section.append(actions);
  }

  return section;
}

function progressBlock(progress = {}) {
  const total = Number(progress.total || 0);
  const completed = Number(progress.completed || 0);
  const percent = total ? Math.round((completed / total) * 100) : 0;
  const wrap = document.createElement("div");
  wrap.id = "slrinsp_progress_section";
  wrap.className = "slrci-progress";
  const line = document.createElement("p");
  line.className = "slrci-progress-line";
  const big = document.createElement("strong");
  big.id = "slrinsp_progress_value";
  big.textContent = `${completed.toLocaleString("id-ID")}/${total.toLocaleString("id-ID")}`;
  const label = document.createElement("span");
  label.textContent = "item terisi";
  const pct = document.createElement("span");
  pct.className = "slrci-progress-pct";
  pct.textContent = `${percent}%`;
  line.append(big, label, pct);
  const track = document.createElement("div");
  track.className = "slrci-track";
  track.setAttribute("role", "progressbar");
  track.setAttribute("aria-valuemin", "0");
  track.setAttribute("aria-valuemax", String(total));
  track.setAttribute("aria-valuenow", String(completed));
  track.setAttribute("aria-label", "Item terisi");
  const fill = document.createElement("span");
  fill.style.width = `${percent}%`;
  track.append(fill);
  wrap.append(line, track);
  return wrap;
}

function count(status, label, value = 0) {
  const item = document.createElement("li");
  item.id = `slrinsp_count_${status}`;
  item.className = `slrci-count is-${status}`;
  const dot = document.createElement("span");
  dot.className = "slrci-count-dot";
  dot.setAttribute("aria-hidden", "true");
  const name = document.createElement("span");
  name.className = "slrci-count-label";
  name.textContent = label;
  const number = document.createElement("strong");
  number.textContent = Number(value || 0).toLocaleString("id-ID");
  item.append(dot, name, number);
  return item;
}
