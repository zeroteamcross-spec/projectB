/** Nama transmisi untuk ditampilkan: "automatic" -> "Automatic", "cvt" -> "CVT". */
export function transmissionLabel(value) {
  const key = String(value ?? "").trim().toLowerCase();
  return { automatic: "Automatic", manual: "Manual", cvt: "CVT", amt: "AMT", dct: "DCT" }[key] ?? (key ? key.toUpperCase() : "");
}
