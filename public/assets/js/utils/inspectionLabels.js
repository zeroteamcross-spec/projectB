/**
 * Nama bagian checklist dan kondisi item inspeksi, dipakai halaman Inspeksi
 * showroom dan laporan inspeksi di halaman mobil pembeli.
 */
const CATEGORY_LABELS = {
  road_test: "Pemeriksaan tes jalan",
  exterior: "Eksterior",
  interior: "Interior",
  underbody_engine: "Bawah body dan bawah kap depan",
  documents: "Dokumen dan kelengkapan",
  general: "Umum",
};

const ITEM_STATUSES = {
  good: { label: "Baik", tone: "ok" },
  fair: { label: "Kurang baik", tone: "warn" },
  bad: { label: "Tidak baik", tone: "bad" },
  not_available: { label: "Tidak tersedia", tone: "muted" },
};

const ITEM_STATUS_ALIASES = {
  baik: "good",
  kurang_baik: "fair",
  tidak_baik: "bad",
  tidak_tersedia: "not_available",
};

export function inspectionCategoryLabel(category) {
  const key = String(category ?? "").trim() || "general";
  return CATEGORY_LABELS[key] ?? key.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

/** { key, label, tone } untuk kondisi item; kondisi tak dikenal: label apa adanya, nada abu-abu. */
export function inspectionItemStatus(value) {
  const raw = String(value ?? "").trim();
  const key = ITEM_STATUSES[raw] ? raw : ITEM_STATUS_ALIASES[raw] ?? "";
  if (key) {
    return { key, ...ITEM_STATUSES[key] };
  }
  return { key: raw, label: raw ? raw.replace(/_/g, " ") : "-", tone: "muted" };
}
