/**
 * Waktu Visit Dealer. Server menyimpan "YYYY-MM-DD HH:MM:SS" (WIB) dan
 * isian memakai <input type="date"> + <input type="time">. Teksnya sama
 * dengan DealerVisitTime::label di server: "Sabtu, 2 Jan 2027 pukul 10.00".
 */
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const PATTERN = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/;

export function visitTimeLabel(value) {
  const match = PATTERN.exec(String(value ?? ""));
  if (!match) {
    return "";
  }
  const [, year, month, day, hour, minute] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day), 12);
  return `${DAYS[date.getDay()]}, ${Number(day)} ${MONTHS[Number(month) - 1]} ${year} pukul ${hour}.${minute}`;
}

/** "2027-01-02 10:00:00" -> { date: "2027-01-02", time: "10:00" }. */
export function splitVisitTime(value) {
  const match = PATTERN.exec(String(value ?? ""));
  return match
    ? { date: `${match[1]}-${match[2]}-${match[3]}`, time: `${match[4]}:${match[5]}` }
    : { date: "", time: "" };
}

/** Milidetik waktu lokal, atau NaN. */
export function visitTimeMs(value) {
  const match = PATTERN.exec(String(value ?? ""));
  if (!match) {
    return Number.NaN;
  }
  const [, year, month, day, hour, minute] = match;
  return new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute)).getTime();
}

export function localDateValue(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function localTimeValue(date = new Date()) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function pad(number) {
  return String(number).padStart(2, "0");
}
