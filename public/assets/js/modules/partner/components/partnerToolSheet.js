import { prefersReducedMotion, toneChip } from "./partnerHomeCharts.js";
import { text } from "./partnerAccountLayout.js";

/**
 * Popup layar penuh untuk satu alat di Tools Mitra (keputusan pemilik produk
 * 2026-12-24: ubin alat membuka popup, bukan isi di bawah ubin). Kepala
 * berisi ikon, nama alat, dan tombol X; isinya bisa digulir sendiri. Di
 * layar lebar ikut kolom HP 520px (pb-frame-fixed).
 *
 * Hanya tombol X yang menutupnya (aturan modal aplikasi: Escape tidak).
 * Selama terbuka, halaman di belakangnya tidak bisa digulir atau dijangkau
 * Tab (inert).
 */
export function createToolSheet({ background = null, onClose = null } = {}) {
  const overlay = document.createElement("div");
  overlay.id = "partner_tools_sheet";
  overlay.className = "pb-frame-fixed fixed inset-0 z-[80] flex flex-col bg-[#f6f7f9] text-[var(--pb-text)]";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "partner_tools_sheet_title");

  const header = document.createElement("header");
  header.className = "shrink-0 border-b border-[var(--pb-border)] bg-white/95 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] shadow-[0_6px_18px_rgba(47,42,38,0.06)] backdrop-blur";
  const bar = document.createElement("div");
  bar.className = "mx-auto flex w-full min-w-0 max-w-[520px] items-center gap-3";
  const chipSlot = document.createElement("span");
  chipSlot.className = "shrink-0";
  const words = document.createElement("div");
  words.className = "grid min-w-0 flex-1 gap-0.5";
  const title = text("h2", "truncate text-base font-black leading-tight text-[var(--pb-text-strong)]", "");
  title.id = "partner_tools_sheet_title";
  const info = text("p", "truncate text-[11px] font-semibold text-[var(--pb-text-muted)]", "");
  info.id = "partner_tools_sheet_info";
  words.append(title, info);
  const close = document.createElement("button");
  close.type = "button";
  close.id = "partner_tools_sheet_close";
  close.className = "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--pb-border)] bg-white text-[var(--pb-text)] shadow-sm transition hover:bg-[var(--pb-surface-muted)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-form-focus)]";
  close.setAttribute("aria-label", "Tutup");
  const mark = document.createElement("i");
  mark.className = "fa-solid fa-xmark block text-base leading-none";
  mark.setAttribute("aria-hidden", "true");
  close.append(mark);
  close.addEventListener("click", () => onClose?.());
  bar.append(chipSlot, words, close);
  header.append(bar);

  const scroller = document.createElement("div");
  scroller.id = "partner_tools_sheet_body";
  scroller.className = "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4";
  const body = document.createElement("div");
  body.id = "partner_tools_panel";
  body.className = "mx-auto grid w-full min-w-0 max-w-[520px] gap-4";
  scroller.append(body);
  overlay.append(header, scroller);

  let previousOverflow = "";
  let opened = false;

  return {
    body,
    get isOpen() {
      return opened;
    },
    /** Ganti alat yang tampil: ikon, nama, dan keterangannya. */
    setTool(tool, chip) {
      title.textContent = tool.title;
      info.textContent = tool.info;
      overlay.dataset.tool = tool.id;
      chipSlot.replaceChildren(chip ?? toneChip(tool.icon, tool.tone, "md"));
      scroller.scrollTop = 0;
    },
    /** Keterangan di bawah nama alat. */
    setInfo(value) {
      info.textContent = value;
    },
    open() {
      if (opened) {
        // Berganti alat di popup yang sama: fokus tetap di dalam popup.
        close.focus({ preventScroll: true });
        return;
      }
      opened = true;
      previousOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = "hidden";
      if (background) {
        background.inert = true;
      }
      document.body.append(overlay);
      if (!prefersReducedMotion()) {
        overlay.animate?.(
          [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }],
          { duration: 220, easing: "cubic-bezier(.2,.8,.2,1)" },
        );
      }
      close.focus({ preventScroll: true });
    },
    close() {
      if (!opened) {
        return;
      }
      opened = false;
      overlay.remove();
      document.documentElement.style.overflow = previousOverflow;
      if (background) {
        background.inert = false;
      }
    },
  };
}
