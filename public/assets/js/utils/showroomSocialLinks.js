/*
 * Sosial media showroom (Instagram, Facebook, YouTube, TikTok): diisi pemilik
 * di Showroom Saya, tampil sebagai tombol di kartu Info Showroom Beranda
 * pembeli. Server (ShowroomSocialLinks.php) menerima nama akun atau link dan
 * selalu menyimpan link https lengkap; di sini hanya urutan, label, ikon, dan
 * penyaring terakhir sebelum link dipasang di halaman.
 */

export const SHOWROOM_SOCIAL_NETWORKS = Object.freeze([
  Object.freeze({ key: "instagram", field: "instagram_url", label: "Instagram", icon: "instagram", placeholder: "@namaakun atau link Instagram", domains: ["instagram.com", "instagr.am"] }),
  Object.freeze({ key: "facebook", field: "facebook_url", label: "Facebook", icon: "facebook", placeholder: "Nama halaman atau link Facebook", domains: ["facebook.com", "fb.com", "fb.me"] }),
  Object.freeze({ key: "youtube", field: "youtube_url", label: "YouTube", icon: "youtube", placeholder: "@namakanal atau link YouTube", domains: ["youtube.com", "youtu.be"] }),
  Object.freeze({ key: "tiktok", field: "tiktok_url", label: "TikTok", icon: "tiktok", placeholder: "@namaakun atau link TikTok", domains: ["tiktok.com"] }),
]);

/**
 * Akun yang terisi, urut Instagram, Facebook, YouTube, TikTok:
 * [{ ...network, url, display }]. Hanya link https ke situs jaringan itu
 * yang dipakai; nilai lain dilewati.
 */
export function showroomSocialLinks(showroom) {
  return SHOWROOM_SOCIAL_NETWORKS.flatMap((network) => {
    const url = safeNetworkUrl(showroom?.[network.field], network.domains);
    return url ? [{ ...network, url, display: socialLinkDisplay(url) }] : [];
  });
}

/** "https://www.instagram.com/hakimmobil/" -> "instagram.com/hakimmobil". */
export function socialLinkDisplay(url) {
  try {
    const parsed = new URL(String(url ?? ""));
    const host = parsed.hostname.replace(/^www\./, "");
    const path = parsed.pathname.replace(/\/+$/, "");
    return `${host}${path}${parsed.search}`;
  } catch {
    return String(url ?? "");
  }
}

function safeNetworkUrl(value, domains) {
  const text = String(value ?? "").trim();
  if (!text) {
    return "";
  }
  try {
    const parsed = new URL(text);
    const host = parsed.hostname.toLowerCase();
    const allowed = domains.some((domain) => host === domain || host.endsWith(`.${domain}`));
    return parsed.protocol === "https:" && allowed && !parsed.username && !parsed.password ? parsed.href : "";
  } catch {
    return "";
  }
}
