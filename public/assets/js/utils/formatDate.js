/**
 * Tanggal saja ("28 Des 2026"), untuk tanggal tanpa jam seperti tanggal
 * pelunasan, serah terima, dan batas cair komisi. "YYYY-MM-DD..." dibaca
 * sebagai tanggal kalender, tidak digeser zona waktu.
 */
export function formatDateOnly(value) {
  if (!value) {
    return "-";
  }

  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  const date = match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(date);
}

export function formatDate(value) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
