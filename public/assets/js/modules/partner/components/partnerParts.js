import { authSecondaryButton } from "../../auth/components/authSplitLayout.js";

const STYLE_ID = "pbmitra_style";

/**
 * Potongan kecil yang dipakai halaman Mitra Carlynk di dalam tata letak login
 * (AuthSplitLayout): tombol Google, langkah singkat, dan pilihan kota/bank
 * yang tampil seperti kolom isian login.
 */
export function ensurePartnerStyles() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .pbmitra-note { font-size: 0.8125rem; line-height: 1.5; color: var(--pbauth-muted, #667677); text-align: center; }
    .pbmitra-steps { display: grid; gap: 0.625rem; margin: 0; padding: 0; list-style: none; }
    .pbmitra-step { display: grid; grid-template-columns: 1.75rem minmax(0, 1fr); gap: 0.75rem; align-items: start; font-size: 0.875rem; line-height: 1.5; color: var(--pbauth-ink, #1f2a2b); }
    .pbmitra-step-no {
      display: grid; place-items: center; width: 1.75rem; height: 1.75rem; border-radius: 999px;
      background: color-mix(in srgb, var(--pbauth-accent, #0f766e) 12%, white); color: var(--pbauth-accent, #0f766e);
      font-size: 0.8125rem; font-weight: 700;
    }
    .pbmitra-select { display: grid; gap: 0.5rem; min-width: 0; font-size: 0.875rem; line-height: 1.3; font-weight: 600; color: var(--pbauth-ink, #1f2a2b); }
    .pbmitra-select-control {
      width: 100%; min-width: 0; min-height: 3.25rem; padding: 0 1rem; border: 1px solid var(--pbauth-line, #dbe3e4); border-radius: 0.75rem;
      background: #ffffff; color: var(--pbauth-ink, #1f2a2b); font: inherit; font-size: 0.9375rem; font-weight: 500; outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .pbmitra-select-control::placeholder { color: #98a5a6; font-weight: 400; }
    .pbmitra-select-control:focus { border-color: var(--pbauth-accent, #0f766e); box-shadow: 0 0 0 4px color-mix(in srgb, var(--pbauth-accent, #0f766e) 15%, transparent); }
    .pbmitra-select-control[aria-invalid="true"] { border-color: #c93b3b; }
    .pbmitra-preview { font-size: 0.8125rem; line-height: 1.45; color: var(--pbauth-muted, #667677); overflow-wrap: anywhere; }
    .pbmitra-preview strong { color: var(--pbauth-ink, #1f2a2b); font-weight: 600; }
  `;
  document.head.append(style);
}

/** Huruf "G" Google, sama dengan tombol Google di halaman login lain. */
function googleGlyph() {
  const glyph = document.createElement("span");
  glyph.className = "pbauth-google";
  glyph.setAttribute("aria-hidden", "true");
  glyph.textContent = "G";
  return glyph;
}

export function partnerGoogleButton({ id, busy = false, label = "Daftar dengan Google", onClick }) {
  const button = authSecondaryButton({
    id,
    label: busy ? "Membuka Google..." : label,
    leading: googleGlyph(),
    onClick,
  });
  button.classList.add("is-google");
  button.disabled = busy;
  if (busy) {
    button.setAttribute("aria-busy", "true");
  }
  return button;
}

export function partnerSteps() {
  const list = document.createElement("ol");
  list.id = "partner_steps_list";
  list.className = "pbmitra-steps";
  [
    "Daftar dengan Google, lalu isi data diri dan rekening Anda.",
    "Bagikan link Mitra Anda ke pemilik showroom mobil.",
    "Showroom mendaftar dan membayar paket pertamanya, komisi Anda ditransfer setiap Senin.",
  ].forEach((text, index) => {
    const item = document.createElement("li");
    item.className = "pbmitra-step";
    const number = document.createElement("span");
    number.className = "pbmitra-step-no";
    number.textContent = String(index + 1);
    const copy = document.createElement("span");
    copy.textContent = text;
    item.append(number, copy);
    list.append(item);
  });
  return list;
}
