/**
 * Batas cair komisi Marketing: 14 hari kerja sejak pelunasan (dihitung server
 * sebagai payout_due_date, YYYY-MM-DD). Keterangan sisa hari kalender sampai
 * batas itu, dipakai admin, showroom, dan Marketing.
 */
export function payoutDueText(dueDate, today = new Date()) {
  const match = String(dueDate ?? "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) {
    return { state: "none", text: "" };
  }
  const due = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((due - now) / 86400000);
  if (days < 0) {
    return { state: "late", text: `Lewat ${-days} hari` };
  }
  if (days === 0) {
    return { state: "today", text: "Hari ini" };
  }
  return { state: "upcoming", text: `${days} hari lagi` };
}
