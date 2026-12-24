import { formatCurrency } from "../../../utils/formatCurrency.js";
import { featuredBillingOption } from "../../../utils/planBillingOptions.js";
import { activeSubscriptionPlans } from "../../public/services/subscriptionPricing.js";

/**
 * Isi Tools Mitra (docs/RANCANGAN_MITRA_CARLYNK.md bagian 11): pesan
 * WhatsApp siap kirim, kalimat gambar promosi, dan harga "mulai" dari
 * Master Harga.
 *
 * Isinya tetap (keputusan 2026-12-24): Mitra tidak bisa mengubah kalimat atau
 * desain, hanya mengisi sapaan singkat dan memilih menampilkan nomor
 * WhatsApp-nya. Semua fitur yang disebut di sini ada di landing carlynk.id
 * (carlynkLanding/content.js); domain sendiri tidak disebut karena hanya
 * ada di paket tertentu.
 */

/** Fitur yang disebut di gambar promosi, sama untuk semua desain. Pendek supaya muat satu baris di kolom kiri. */
export const PROMO_BENEFITS = Object.freeze([
  "Katalog mobil online",
  "Booking fee online",
  "Tim marketing & komisi",
  "Bisa dari HP & laptop",
]);

/**
 * Desain gambar promosi. headline: satu baris per elemen, *...* = warna
 * sorotan. Warna: bg (dua warna gradasi), ink (teks utama), soft (teks
 * kedua), accent (sorotan, tanda centang), badge (latar harga), badgeInk,
 * logo ("putih" atau "teal": berkas logo landing).
 */
export const PROMO_THEMES = Object.freeze([
  {
    id: "teal",
    label: "Teal",
    headline: ["Satu Platform", "untuk Manajemen", "*Showroom Mobil*"],
    sub: "Katalog mobil online, booking fee, dan tim marketing dalam satu aplikasi.",
    bg: ["#00363c", "#006a73"],
    ink: "#ffffff",
    soft: "rgba(255,255,255,0.78)",
    accent: "#e0c690",
    badge: "#e0c690",
    badgeInk: "#062b2f",
    shape: "rgba(224,198,144,0.16)",
    logo: "putih",
  },
  {
    id: "putih",
    label: "Putih",
    headline: ["Jualan Mobil", "Lebih Rapi dengan", "*Katalog Online*"],
    sub: "Semua unit showroom Anda tampil rapi dan mudah dibagikan ke pembeli.",
    bg: ["#ffffff", "#e3f1f2"],
    ink: "#0b2f33",
    soft: "#4d6668",
    accent: "#00737c",
    badge: "#006069",
    badgeInk: "#ffffff",
    shape: "rgba(0,96,105,0.08)",
    logo: "teal",
  },
  {
    id: "emas",
    label: "Emas",
    headline: ["Bikin Showroom", "Anda *Naik Kelas*"],
    sub: "Tampil profesional di depan pembeli, dari HP sampai laptop.",
    bg: ["#16130e", "#3b3122"],
    ink: "#fff8ea",
    soft: "rgba(255,248,234,0.74)",
    accent: "#e6c98f",
    badge: "#e6c98f",
    badgeInk: "#211a10",
    shape: "rgba(230,201,143,0.14)",
    logo: "putih",
  },
  // Desain dengan susunan sendiri (partnerPromoDesigns.js), 2026-12-24.
  {
    id: "mobil",
    label: "Mobil",
    layout: "fleet",
    headline: ["Semua Unit Showroom", "Tampil di *Satu Katalog*"],
    sub: "Pembeli melihat foto, harga, dan detail setiap unit langsung dari HP.",
    bg: ["#03181d", "#0a3a42"],
    ink: "#ffffff",
    soft: "rgba(255,255,255,0.8)",
    accent: "#8fe3d8",
    badge: "#e0c690",
    badgeInk: "#062b2f",
    shape: "rgba(143,227,216,0.14)",
    logo: "putih",
  },
  {
    id: "solusi",
    label: "Solusi",
    layout: "problem",
    headline: ["Masih Repot Kirim", "Foto Mobil", "*Satu per Satu?*"],
    sub: "Cukup bagikan *satu link katalog*.",
    bg: ["#fffaf2", "#f2e4cf"],
    ink: "#2b2118",
    soft: "#6b5a48",
    accent: "#c4533a",
    badge: "#00636c",
    badgeInk: "#ffffff",
    shape: "rgba(196,83,58,0.08)",
    logo: "teal",
  },
  {
    id: "genggam",
    label: "Genggam",
    layout: "hand",
    headline: ["Katalog Showroom", "di *Genggaman*", "Pembeli"],
    sub: "Pembeli cukup buka link untuk melihat stok, lalu booking dari HP.",
    bg: ["#eef8ff", "#c4e2f7"],
    ink: "#0b2a43",
    soft: "#3d5870",
    accent: "#0a72c2",
    badge: "#0b2a43",
    badgeInk: "#ffffff",
    shape: "rgba(10,114,194,0.10)",
    logo: "teal",
  },
  {
    id: "harga",
    label: "Harga",
    layout: "price",
    headline: ["Katalog Online", "untuk *Showroom Anda*"],
    sub: "Katalog mobil, booking fee, dan tim marketing dalam satu aplikasi.",
    bg: ["#08122b", "#1a2e5c"],
    ink: "#ffffff",
    soft: "rgba(255,255,255,0.76)",
    accent: "#f3c969",
    badge: "#f3c969",
    badgeInk: "#1a1406",
    shape: "rgba(243,201,105,0.12)",
    logo: "putih",
  },
]);

/** Ukuran gambar promosi, dalam piksel. */
export const PROMO_FORMATS = Object.freeze([
  { id: "status", label: "Status WA", width: 1080, height: 1920, hint: "Ukuran Status WhatsApp dan story Instagram." },
  { id: "post", label: "Postingan", width: 1080, height: 1080, hint: "Kotak untuk grup WA, Facebook, dan Instagram." },
  { id: "print", label: "Cetak A5", width: 1748, height: 2480, hint: "Flyer A5 siap cetak (300 dpi)." },
]);

/**
 * Pesan WhatsApp siap kirim. text({ name, link, price }) membuat isinya;
 * price boleh "" (harga belum bisa dimuat), kalimat harganya lalu dilewati.
 */
export const PARTNER_MESSAGES = Object.freeze([
  {
    id: "perkenalan",
    title: "Perkenalan",
    use: "Chat pribadi ke pemilik showroom",
    text: ({ name, link, price }) => [
      `Halo Bapak/Ibu, perkenalkan saya ${name}, Mitra Carlynk.`,
      `Carlynk adalah aplikasi untuk showroom mobil: katalog mobil online yang rapi, halaman detail setiap unit, booking fee online dari pembeli, dan tim marketing dengan komisi otomatis.${price ? ` Paketnya ${price}.` : ""}`,
      `Kalau berminat, Bapak/Ibu bisa melihat dan mendaftar lewat link ini:\n${link}`,
      "Kalau ada yang ingin ditanyakan, silakan balas pesan ini.",
    ].join("\n\n"),
  },
  {
    id: "grup",
    title: "Untuk grup jual beli mobil",
    use: "Grup WhatsApp atau Facebook",
    text: ({ link }) => [
      "Untuk rekan-rekan pemilik showroom mobil:",
      "Stok mobil sering tenggelam di grup dan status? Dengan Carlynk, semua unit tampil di satu katalog online yang bisa dibagikan ke pembeli kapan saja.",
      ["• Katalog mobil online", "• Booking fee online", "• Tim marketing dan komisi otomatis", "• Bisa dibuka dari HP, tablet, dan laptop"].join("\n"),
      `Info dan pendaftaran: ${link}`,
    ].join("\n\n"),
  },
  {
    id: "tindak-lanjut",
    title: "Tindak lanjut",
    use: "Dua atau tiga hari setelah perkenalan",
    text: ({ name, link }) => [
      `Halo Bapak/Ibu, saya ${name} dari Carlynk. Beberapa hari lalu saya mengirim info tentang katalog online untuk showroom. Apakah sudah sempat dilihat?`,
      `Kalau ada yang ingin ditanyakan, saya siap bantu. Link pendaftarannya:\n${link}`,
    ].join("\n\n"),
  },
  {
    id: "harga",
    title: "Info harga paket",
    use: "Untuk yang bertanya harga",
    text: ({ link, price }) => [
      `Carlynk untuk showroom mobil${price ? `, ${price}` : ""}.`,
      "Sudah termasuk katalog online, halaman detail mobil, inspeksi kendaraan, booking fee online, dan dasbor penjualan.",
      `Pilihan paket dan harga lengkapnya ada di sini:\n${link}`,
    ].join("\n\n"),
  },
  {
    id: "luar-kota",
    title: "Pembeli dari luar kota",
    use: "Showroom yang ingin menjangkau kota lain",
    text: ({ link }) => [
      "Banyak pembeli dari luar kota ragu karena tidak bisa melihat unit secara langsung.",
      "Dengan Carlynk, showroom bisa menampilkan foto dan hasil inspeksi setiap mobil, lalu menerima booking fee secara online. Pembeli jadi lebih yakin sebelum datang.",
      `Info lengkap: ${link}`,
    ].join("\n\n"),
  },
  {
    id: "status",
    title: "Teks untuk Status WA",
    use: "Ditempel bersama gambar status",
    text: ({ link, price }) => `Punya showroom mobil? Tampilkan semua unit Anda di katalog online Carlynk${price ? `, ${price}` : ""}. Daftar: ${link}`,
  },
]);

/**
 * Harga termurah di kartu harga carlynk.id (opsi utama setiap paket aktif),
 * untuk kalimat "mulai Rp50.000/bulan". null bila tidak ada paket berharga.
 *
 * @returns {{ price: number, months: number, text: string, label: string } | null}
 */
export function startingPrice(plans = []) {
  let best = null;
  for (const plan of activeSubscriptionPlans(plans)) {
    const option = featuredBillingOption(plan);
    const price = Number(option?.price ?? 0);
    if (price > 0 && (!best || price < best.price)) {
      best = { price, months: Math.max(1, Math.trunc(Number(option?.months) || 1)) };
    }
  }
  if (!best) {
    return null;
  }
  const amount = `${formatCurrency(best.price).replace(/\s/g, "")}${periodSuffix(best.months)}`;
  return { ...best, text: `mulai ${amount}`, label: `Mulai ${amount}` };
}

function periodSuffix(months) {
  if (months === 1) {
    return "/bulan";
  }
  return months === 12 ? "/tahun" : `/${months} bulan`;
}

/** "6281234567890" -> "0812-3456-7890", untuk dibaca di gambar promosi. */
export function readableWhatsapp(digits) {
  const value = String(digits ?? "").replace(/\D/g, "");
  if (!value) {
    return "";
  }
  const local = value.startsWith("62") ? `0${value.slice(2)}` : value;
  return [local.slice(0, 4), local.slice(4, 8), local.slice(8)].filter(Boolean).join("-");
}

/** Alamat wa.me untuk mengirim teks (tanpa nomor: pengguna memilih kontaknya di WhatsApp). */
export function whatsappTextUrl(textValue, number = "") {
  const digits = String(number ?? "").replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(String(textValue ?? ""))}`;
}

/** Link Mitra tanpa "https://", untuk dicetak di gambar: carlynk.id/?sub=kode. */
export function printableLink(link) {
  return String(link ?? "").replace(/^https?:\/\//i, "");
}
