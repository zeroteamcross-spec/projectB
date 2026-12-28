/**
 * Bahan bakar untuk tombol saring cepat di katalog HP. Tombol ini
 * menggantikan tombol jenis bodi (SUV, MPV, ...) atas permintaan pemilik
 * 2026-12-28 (tugas 097). Nilainya sama dengan isian `fuel_type` di form
 * mobil seller (bensin, solar, listrik, hybrid; lihat
 * app/Modules/Cars/Requests/CarPayloadRules.php). Label tombol mengikuti
 * permintaan: Bensin, Diesel, EV, Hybrid. Keempatnya selalu tampil.
 */
export const CAR_FUEL_TYPES = Object.freeze([
  { value: "bensin", label: "Bensin", icon: "gauge" },
  { value: "solar", label: "Diesel", icon: "gauge" },
  { value: "listrik", label: "EV", icon: "bolt" },
  { value: "hybrid", label: "Hybrid", icon: "bolt" },
]);

const VALUES = new Set(CAR_FUEL_TYPES.map((type) => type.value));

/** Nilai yang dikenal, atau "" bila kosong/tidak dikenal. */
export function normalizeCarFuelType(value) {
  const type = String(value ?? "").trim().toLowerCase();
  return VALUES.has(type) ? type : "";
}

export function carFuelTypeLabel(value) {
  return CAR_FUEL_TYPES.find((type) => type.value === value)?.label ?? "";
}
