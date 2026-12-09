/**
 * Jenis bodi mobil untuk tombol filter katalog. Admin mengisinya per model
 * di Master Merek (field `body_type` pada model); API katalog mengembalikan
 * `body_type` per mobil dan `meta.body_type_counts`. Daftar yang sama ada di
 * app/Modules/Cars/Support/CarBodyTypes.php.
 */
// `always`: jenis utama yang selalu tampil di katalog meski showroom belum
// punya mobilnya; jenis lain hanya tampil bila ada mobilnya.
export const CAR_BODY_TYPES = Object.freeze([
  { value: "suv", label: "SUV", icon: "carFront", always: true },
  { value: "mpv", label: "MPV", icon: "users", always: true },
  { value: "hatchback", label: "Hatchback", icon: "car", always: true },
  { value: "citycar", label: "City Car", icon: "car", always: true },
  { value: "sedan", label: "Sedan", icon: "carb" },
  { value: "pickup", label: "Pick-up", icon: "truck" },
  { value: "lainnya", label: "Lainnya", icon: "ellipsis" },
]);

export const CAR_BODY_TYPE_OTHER = "lainnya";

const VALUES = new Set(CAR_BODY_TYPES.map((type) => type.value));

/** Nilai yang dikenal, atau "" bila kosong/tidak dikenal (untuk form admin). */
export function normalizeCarBodyType(value) {
  const type = String(value ?? "").trim().toLowerCase();
  return VALUES.has(type) ? type : "";
}

export function carBodyTypeLabel(value) {
  return CAR_BODY_TYPES.find((type) => type.value === value)?.label ?? "";
}
