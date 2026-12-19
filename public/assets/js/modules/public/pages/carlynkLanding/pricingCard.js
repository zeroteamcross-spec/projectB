/**
 * Kartu paket harga di halaman utama carlynk.id (bagian "Harga"): markup dan
 * gayanya. Dipisah dari markup.js/styles.js supaya pratinjau kartu di Master
 * Harga admin memakai kartu yang sama persis tanpa ikut memuat seluruh
 * landing. Ubah tampilan kartu di sini; landing dan pratinjau ikut berubah.
 */
import { formatCurrency } from "../../../../utils/formatCurrency.js";
import { badgeStatesSaving, firstPaymentNote, planPriceView } from "../../../../utils/planPrice.js";
import { registrationPackageUrl } from "../../services/subscriptionPricing.js";
import { billingOptionLabel, featuredBillingOption, planBillingOptions, planWithBillingOption } from "../../../../utils/planBillingOptions.js";
import { recommendedLabel } from "../../../../utils/planRecommendedLabel.js";

const ID_FONT = "carlynk_landing_font";
const ID_PRAKONEKSI = "carlynk_landing_font_preconnect";

// Plus Jakarta Sans, sesuai metadata font di PDF desain. Hanya empat berat
// yang benar-benar dipakai: 400 badan, 500 label, 700 judul kartu, 800 judul
// bagian.
const URL_FONT = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;700;800&display=swap";
const HOST_FONT = ["https://fonts.googleapis.com", "https://fonts.gstatic.com"];

export const FONT_LANDING = '"Plus Jakarta Sans",system-ui,-apple-system,Segoe UI,sans-serif';

export function teks(nilai) {
  return String(nilai ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Font landing. Dimuat saat dibutuhkan, bukan di index.html, supaya rute lain
 * tidak ikut menunggu Google Fonts saat aplikasi boot. Berkas woff2 duduk di
 * host kedua, jadi prakoneksi menjalankan DNS dan TLS-nya lebih awal.
 */
export function pasangFontLanding() {
  if (!document.getElementById(ID_PRAKONEKSI)) {
    HOST_FONT.forEach((host, i) => {
      const tautan = document.createElement("link");
      if (i === 0) {
        tautan.id = ID_PRAKONEKSI;
      }
      tautan.rel = "preconnect";
      tautan.href = host;
      tautan.crossOrigin = "anonymous";
      document.head.append(tautan);
    });
  }
  if (!document.getElementById(ID_FONT)) {
    const font = document.createElement("link");
    font.id = ID_FONT;
    font.rel = "stylesheet";
    font.href = URL_FONT;
    document.head.append(font);
  }
}

/**
 * Gaya kartu harga di bawah selektor `scope`. Di landing, dasar halaman
 * (font, h3, p, tautan) sudah dipasang styles.js; `mandiri: true` ikut
 * memasang dasar itu untuk wadah di luar landing, seperti pratinjau admin.
 */
export function gayaKartuHarga(scope, { mandiri = false } = {}) {
  const s = scope;
  const dasar = mandiri ? `
${s}{color:#16211f;font-family:${FONT_LANDING};-webkit-font-smoothing:antialiased}
${s},${s} *{box-sizing:border-box}
${s} a{text-decoration:none;color:inherit}
${s} h3{margin:0;font-weight:700;letter-spacing:-.02em;line-height:1.25}
${s} p{margin:0;line-height:1.62}
` : "";
  return `${dasar}
${s} .ck-harga__kartu{position:relative;display:flex;flex-direction:column;gap:7px;min-width:0;padding:26px;border:1px solid #93babb;border-radius:24px;background:#f8fcfb;color:#123f43;box-shadow:0 18px 36px rgba(0,27,31,.16)}
${s} .ck-harga__kartu--utama{border:3px solid #dbbb81;padding:24px;box-shadow:0 20px 42px rgba(0,25,28,.28)}
${s} .ck-harga__rekomendasi{align-self:flex-start;padding:5px 10px;border-radius:99px;background:#c1a372;color:#092d32;font-size:11px;font-weight:800}
${s} .ck-harga__tanda{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
${s} .ck-harga__badge{padding:5px 10px;border-radius:99px;background:#d6ecea;color:#0a4d52;font-size:11px;font-weight:800}
${s} .ck-harga__keterangan{font-size:13px;line-height:1.5;color:#3f5a5b}
${s} .ck-harga__badge-durasi{display:inline-block;margin-left:4px;padding:1px 7px;border-radius:99px;background:#fbe9d6;color:#8a4210;font-size:10px;font-weight:800;vertical-align:1px}
${s} .ck-harga__kartu h3{margin-top:4px;font-size:20px;color:#003f46}
${s} .ck-harga__nominal{font-size:clamp(24px,2.4vw,32px);font-weight:800;color:#006069;overflow-wrap:anywhere}
${s} .ck-harga__periode{font-size:12px;font-weight:700;color:#5b6d6d}
${s} .ck-harga__asli{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:13px;font-weight:700;color:#5b6d6d}
${s} .ck-harga__asli s{text-decoration-thickness:1.5px}
${s} .ck-harga__hemat{padding:3px 9px;border-radius:99px;background:#e2f1ec;color:#076457;font-size:11px;font-weight:800}
${s} .ck-harga__promo{font-size:12px;font-weight:700;line-height:1.5;color:#076457}
${s} .ck-harga__durasi{margin-top:4px;padding:8px 11px;border-radius:12px;background:#e8f3f1;font-size:12px;font-weight:600;line-height:1.6;color:#174f53}
${s} .ck-harga__durasi strong{font-weight:800;color:#003f46}
${s} .ck-harga__sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
${s} .ck-harga__kartu ul{display:grid;gap:10px;margin:14px 0 24px;padding:0;list-style:none;font-size:13px;line-height:1.5}
${s} .ck-harga__kartu li{display:flex;gap:9px;align-items:flex-start}
${s} .ck-harga__kartu li::before{content:"✓";font-weight:800;color:#087466}
${s} .ck-harga__kosong{margin:15px 0 25px;font-size:13px;color:#5b6d6d}
${s} .ck-harga__pilih{display:flex;align-items:center;justify-content:center;min-height:46px;margin-top:auto;padding:9px 16px;border-radius:12px;background:#00545d;color:#fff!important;font-size:13px;font-weight:800;text-align:center;transition:background .2s ease,transform .2s ease}
${s} .ck-harga__pilih:hover{background:#00747a;transform:translateY(-2px)}
`;
}

export function landingPricingCardsMarkup(plans, rute, { loading = false, error = false } = {}) {
  if (loading) {
    return '<p class="ck-harga__belum" role="status">Memuat harga paket terbaru...</p>';
  }
  if (error) {
    return '<p class="ck-harga__belum" role="status">Harga paket belum dapat dimuat. Silakan muat ulang halaman.</p>';
  }

  return plans.length
    ? plans.map((plan) => {
        const recommended = Boolean(plan.is_recommended);
        const signupUrl = registrationPackageUrl(rute.daftar, plan);
        // Harga besar: durasi unggulan Master Harga (bawaan: durasi utama).
        const featured = featuredBillingOption(plan);
        const shown = planWithBillingOption(plan, featured);
        const tags = [
          recommended ? `<span class="ck-harga__rekomendasi">${teks(recommendedLabel(plan, "Paling diminati"))}</span>` : "",
          plan.badge ? `<span class="ck-harga__badge">${teks(plan.badge)}</span>` : "",
        ].filter(Boolean).join("");
        return `<article class="ck-harga__kartu${recommended ? " ck-harga__kartu--utama" : ""}">
          ${tags ? `<div class="ck-harga__tanda">${tags}</div>` : ""}
          <h3>${teks(plan.name)}</h3>
          ${plan.description ? `<p class="ck-harga__keterangan">${teks(plan.description)}</p>` : ""}
          ${originalPriceMarkup(shown, featured?.badge)}
          <p class="ck-harga__nominal">${teks(formatCurrency(shown.price))}</p>
          <p class="ck-harga__periode">${teks(shown.billing_period || "per bulan")}${featured.badge ? ` <span class="ck-harga__badge-durasi">${teks(featured.badge)}</span>` : ""}</p>
          ${firstPaymentMarkup(shown)}
          ${otherDurationsMarkup(plan, featured)}
          ${Array.isArray(plan.features) && plan.features.length
            ? `<ul>${plan.features.map((feature) => `<li>${teks(feature)}</li>`).join("")}</ul>`
            : '<p class="ck-harga__kosong">Fitur paket dapat dilihat saat pendaftaran.</p>'}
          <a class="ck-harga__pilih" href="${signupUrl}" aria-label="Pilih Paket ${teks(plan.name)}">Pilih Paket</a>
        </article>`;
      }).join("")
    : '<p class="ck-harga__belum">Paket aktif sedang disiapkan. Hubungi tim Carlynk untuk informasi harga terbaru.</p>';
}

/** Harga asli dicoret + "Hemat 40%" untuk paket yang punya diskon (tanpa "Hemat" kalau badge opsinya sudah menyebutnya). */
function originalPriceMarkup(plan, badge = "") {
  const view = planPriceView(plan);
  if (!view.hasDiscount) {
    return "";
  }
  const saving = view.discountPercent >= 1 && !badgeStatesSaving(badge) ? `<span class="ck-harga__hemat">Hemat ${view.discountPercent}%</span>` : "";
  return `<p class="ck-harga__asli"><span class="ck-harga__sr">Harga asli</span><s>${teks(formatCurrency(view.originalPrice))}</s>${saving}</p>`;
}

/** "Tersedia juga: Tahunan Rp 1.500.000 · ..." untuk paket dengan pilihan durasi lain; dipilih saat mendaftar. */
function otherDurationsMarkup(plan, featured = planBillingOptions(plan)[0]) {
  const others = planBillingOptions(plan).filter((option) => option.months !== featured?.months);
  if (!others.length) {
    return "";
  }
  const items = others
    .map((option) => `<span><strong>${teks(billingOptionLabel(option))}</strong> ${teks(formatCurrency(option.price))}${option.badge ? ` <span class="ck-harga__badge-durasi">${teks(option.badge)}</span>` : ""}</span>`)
    .join('<span aria-hidden="true"> · </span>');
  return `<p class="ck-harga__durasi">Tersedia juga: ${items}</p>`;
}

/** "Harga promo untuk pembayaran pertama. Perpanjangan Rp ..." untuk paket promo pembayaran pertama. */
function firstPaymentMarkup(plan) {
  const message = firstPaymentNote(plan);
  return message ? `<p class="ck-harga__promo">${teks(message)}</p>` : "";
}
