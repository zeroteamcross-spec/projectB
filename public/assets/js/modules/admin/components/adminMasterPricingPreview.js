import { gayaKartuHarga, landingPricingCardsMarkup, pasangFontLanding } from "../../public/pages/carlynkLanding/pricingCard.js";

const STYLE_ID = "admstpr-landing-preview-style";
const SCOPE = ".admstpr-landing-preview";

/**
 * Pratinjau kartu di modal Edit Paket Harga: kartu yang sama persis dengan
 * bagian Harga di carlynk.id (carlynkLanding/pricingCard.js), di atas latar
 * teal halaman itu. Dulu pratinjau memakai kartu daftar admin, yang
 * menampilkan harga normal (tidak pernah tampil ke showroom) dan tata letak
 * yang berbeda dari kartu aslinya.
 *
 * Isinya hanya gambar: tombol "Pilih Paket" tidak bisa diklik.
 */
export function AdminMasterPricingPreview({ plan = {}, id = "" } = {}) {
  ensureStyles();
  const wrap = document.createElement("div");
  if (id) {
    wrap.id = id;
  }
  wrap.className = "admstpr-landing-preview";

  const stage = document.createElement("div");
  stage.className = "admstpr-landing-preview__stage";
  stage.inert = true;
  stage.innerHTML = landingPricingCardsMarkup([plan], { daftar: "#" });
  wrap.append(stage);

  if (String(plan?.status ?? "active") !== "active") {
    const note = document.createElement("p");
    note.className = "admstpr-landing-preview__note";
    note.textContent = "Paket nonaktif tidak tampil di halaman harga carlynk.id.";
    wrap.append(note);
  }
  return wrap;
}

function ensureStyles() {
  pasangFontLanding();
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `${gayaKartuHarga(SCOPE, { mandiri: true })}
${SCOPE} .admstpr-landing-preview__stage{padding:12px;border-radius:22px;background:linear-gradient(145deg,#003f46,#00636b 60%,#004950)}
${SCOPE} .admstpr-landing-preview__note{margin-top:8px;font-size:11px;font-weight:700;line-height:1.5;color:#8a4210}
`;
  document.head.append(style);
}
