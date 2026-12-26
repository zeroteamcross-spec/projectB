// Spesifikasi penggerak mobil. Mobil listrik ditulis dengan kapasitas baterai
// dan jarak sekali isi daya; mobil lain dengan kapasitas mesin. Sama dengan
// aturan simpan di server (CarService::normalizePayload()).

export function isElectricCar(car) {
  return String(car?.fuel_type ?? "").toLowerCase() === "listrik";
}

/** "1.500 cc", atau "" bila kosong. */
export function engineCapacityText(car) {
  const cc = Number(car?.engine_capacity_cc);
  return cc > 0 ? `${new Intl.NumberFormat("id-ID").format(cc)} cc` : "";
}

/** "50,8 kWh", atau "" bila kosong. */
export function batteryCapacityText(car) {
  const kwh = Number(car?.battery_capacity_kwh);
  return kwh > 0 ? `${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(kwh)} kWh` : "";
}

/** "400 km", atau "" bila kosong. */
export function electricRangeText(car) {
  const km = Number(car?.electric_range_km);
  return km > 0 ? `${new Intl.NumberFormat("id-ID").format(km)} km` : "";
}
