/*
 * Waktu notifikasi. Server mengirim "2026-12-19 14:20:00" (waktu lokal);
 * notifikasi yang baru datang bisa berupa ISO.
 */

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** Teks waktu -> Date, atau null bila tidak terbaca. */
export function notificationDate(value) {
  const text = String(value ?? "").trim();
  if (!text) {
    return null;
  }
  const date = new Date(/^\d{4}-\d{2}-\d{2} \d/.test(text) ? text.replace(" ", "T") : text);
  return Number.isFinite(date.getTime()) ? date : null;
}

/**
 * Waktu singkat untuk daftar lonceng, dengan kata lengkap: "Baru saja",
 * "25 menit lalu", "20 jam lalu", "3 hari lalu", lalu "2 Des" (tahun lain:
 * "25 Nov 2025").
 */
export function notificationRelativeTime(value, now = new Date()) {
  const date = notificationDate(value);
  if (!date) {
    return "";
  }
  const minutes = Math.floor(Math.max(0, now.getTime() - date.getTime()) / 60000);
  if (minutes < 1) {
    return "Baru saja";
  }
  if (minutes < 60) {
    return `${minutes} menit lalu`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} jam lalu`;
  }
  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days} hari lalu`;
  }
  const year = date.getFullYear() === now.getFullYear() ? "" : ` ${date.getFullYear()}`;
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}${year}`;
}
