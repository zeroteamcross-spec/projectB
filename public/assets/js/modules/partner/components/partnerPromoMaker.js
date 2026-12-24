import { createIcon } from "../../../theme/iconRegistry.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { openPhotoViewer } from "../../public/components/publicPhotoViewer.js";
import { partnerButtonClass, text } from "./partnerAccountLayout.js";
import { sectionTitle } from "./partnerHomeCharts.js";
import { filterPills, softBox, toneCard } from "./partnerPageParts.js";
import { planChoice } from "./partnerPlanPicker.js";
import { canvasToPngFile, ensurePromoFonts, loadPromoAssets, renderPromoImage, renderQrCard } from "../services/partnerPromoImage.js";
import { PROMO_FORMATS, PROMO_THEMES } from "../services/partnerToolsContent.js";

/**
 * Tools Mitra: pembuat gambar promosi (Status WA, postingan, flyer A5) dan
 * kartu QR. Gambar dibuat di HP Mitra lalu diunduh atau dibagikan; tidak
 * ada yang diunggah ke server. Ketuk pratinjau gambar promosi untuk
 * melihatnya layar penuh berlatar hitam (penampil foto pembeli).
 */

let preparing = null;

/** Huruf dan gambar landing dimuat sekali untuk semua gambar di halaman ini. */
function prepareAssets() {
  preparing ??= Promise.all([ensurePromoFonts(), loadPromoAssets()]).then(([, assets]) => assets);
  return preparing;
}

/**
 * Kartu pembuat gambar. data: { name, city, whatsapp, greeting, link,
 * linkText, price, offer, plan }. choice: { format, theme } yang dipilih
 * terakhir, supaya pilihan tidak kembali ke awal saat halaman digambar ulang.
 * plans/planId/starting/onPlan: pilihan paket (promosi per paket).
 */
export function promoMakerCard({ data, choice, onChoice, onOpenSettings, phoneHidden, plans = [], planId = "", starting = null, onPlan }) {
  const card = toneCard("partner_tools_maker", "orange");
  const format = PROMO_FORMATS.find((item) => item.id === choice.format) ?? PROMO_FORMATS[0];
  const theme = PROMO_THEMES.find((item) => item.id === choice.theme) ?? PROMO_THEMES[0];

  const formatPills = filterPills({
    id: "partner_tools_maker_format",
    label: "Ukuran gambar",
    value: format.id,
    options: PROMO_FORMATS.map((item) => ({ value: item.id, label: item.label })),
    onChange: (value) => onChoice({ ...choice, format: value }),
  });
  const themePicker = designPicker({ format, value: theme.id, data, onChange: (value) => onChoice({ ...choice, theme: value }) });

  const frame = document.createElement("div");
  frame.id = "partner_tools_maker_preview";
  frame.className = "grid min-h-[12rem] min-w-0 place-items-center rounded-[1.25rem] bg-[#f3ede4] p-4";
  const canvas = document.createElement("canvas");
  canvas.id = "partner_tools_maker_canvas";
  canvas.className = "hidden h-auto w-full rounded-[0.9rem] shadow-[0_14px_30px_rgba(47,42,38,0.22)]";
  canvas.style.maxWidth = format.id === "post" ? "22rem" : "17rem";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", `Pratinjau gambar ${format.label}, desain ${theme.label}`);
  const waiting = text("p", "text-xs font-semibold text-[var(--pb-text-muted)]", "Menyiapkan gambar...");
  waiting.setAttribute("role", "status");

  // Pratinjau bisa diketuk: gambar tampil layar penuh, tepinya hitam.
  const fileName = `carlynk-${slugPart(data.code)}${data.plan ? `-${slugPart(data.plan.id)}` : ""}-${format.id}-${theme.id}.png`;
  const open = document.createElement("button");
  open.type = "button";
  open.id = "partner_tools_maker_open";
  open.className = "grid w-full min-w-0 cursor-zoom-in place-items-center rounded-[0.9rem] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-form-focus)] disabled:cursor-default";
  open.setAttribute("aria-label", "Lihat gambar layar penuh");
  open.disabled = true;
  const holder = document.createElement("span");
  holder.className = "relative block w-full";
  holder.style.maxWidth = canvas.style.maxWidth;
  const zoomHint = document.createElement("span");
  zoomHint.className = "pointer-events-none absolute bottom-2.5 right-2.5 hidden h-8 w-8 place-items-center rounded-full bg-black/55 text-xs text-white shadow-[0_4px_10px_rgba(0,0,0,0.25)]";
  zoomHint.setAttribute("aria-hidden", "true");
  const zoomGlyph = document.createElement("i");
  zoomGlyph.className = "fa-solid fa-expand";
  zoomHint.append(zoomGlyph);
  holder.append(canvas, zoomHint);
  open.append(holder);
  open.addEventListener("click", () => showFullScreen(canvas, fileName, open));
  frame.append(waiting, open);

  const download = button("partner_tools_maker_download", true, "download", "Unduh gambar");
  const share = button("partner_tools_maker_share", false, "whatsapp", "Bagikan");
  share.hidden = true;
  download.disabled = true;
  share.disabled = true;

  prepareAssets().then((assets) => {
    if (!card.isConnected) {
      // Kartu sudah diganti (pilihan lain atau halaman ditinggal) sebelum gambar siap.
      return;
    }
    renderPromoImage(canvas, { format, theme, data, assets });
    themePicker.paint(assets);
    canvas.classList.remove("hidden");
    zoomHint.classList.replace("hidden", "grid");
    open.disabled = false;
    waiting.remove();
    download.disabled = false;
    share.disabled = false;
    share.hidden = !canShareFiles();
  }).catch(() => {
    waiting.textContent = "Gambar belum bisa dibuat. Muat ulang halaman ini.";
  });

  download.addEventListener("click", () => saveCanvas(canvas, fileName, download));
  share.addEventListener("click", () => shareCanvas(canvas, fileName, share));

  const actions = document.createElement("div");
  actions.className = "grid min-w-0 grid-cols-2 gap-2.5";
  actions.append(download, share);

  const notes = [text("p", "text-xs leading-relaxed text-[var(--pb-text-muted)]", format.id === "status"
    ? `${format.hint} Di WhatsApp, pilih "Status saya". Teksnya ada di Pesan WhatsApp, "Teks untuk Status WA".`
    : format.hint)];
  if (phoneHidden) {
    const note = text("span", "min-w-0", "Nomor WhatsApp Anda tidak ditampilkan di gambar. ");
    note.append(settingsLink("partner_tools_maker_settings", onOpenSettings, "Ubah di Data promosi"));
    notes.unshift(softBox({ id: "partner_tools_maker_phone_hidden", icon: "info", tone: "gold", children: [note] }));
  }

  card.append(
    sectionTitle({ icon: "image", tone: "orange", title: "Gambar promosi", subtitle: "Status WA, postingan, dan flyer" }),
    ...planChoice({ id: "partner_tools_maker_plan", plans, value: planId, starting, onChange: onPlan }),
    label("Ukuran"),
    formatPills,
    label("Desain"),
    themePicker.node,
    frame,
    actions,
    ...notes,
  );
  return card;
}

/** Ukuran gambar kecil pilihan desain (piksel layar), sesuai bentuk ukuran gambar. */
const THUMB_WIDTH = Object.freeze({ status: 62, post: 84, print: 74 });

/**
 * Pilihan desain: gambar kecil setiap desain di ukuran yang sedang dipilih,
 * berjajar dan bisa digeser ke samping. paint(assets) menggambarnya setelah
 * huruf dan gambar landing termuat.
 */
function designPicker({ format, value, data, onChange }) {
  const row = document.createElement("div");
  row.id = "partner_tools_maker_theme";
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", "Desain gambar");
  row.className = "-mx-5 flex min-w-0 snap-x gap-2.5 overflow-x-auto px-5 pb-1.5 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
  const width = THUMB_WIDTH[format.id] ?? THUMB_WIDTH.status;
  const height = Math.round((width * format.height) / format.width);
  let selectedOption = null;
  const options = PROMO_THEMES.map((item) => {
    const selected = item.id === value;
    const option = document.createElement("button");
    option.type = "button";
    option.id = `partner_tools_maker_theme_${item.id}`;
    option.setAttribute("aria-pressed", selected ? "true" : "false");
    option.setAttribute("aria-label", `Desain ${item.label}`);
    option.className = `grid shrink-0 snap-start justify-items-center gap-1.5 rounded-[1rem] p-1.5 text-[11px] font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-form-focus)] ${selected ? "bg-[#fff1e6] text-[#b4541d] ring-2 ring-[#e07b39]" : "bg-white/60 text-[var(--pb-text-muted)] ring-1 ring-[rgba(47,42,38,0.08)] hover:bg-white"}`;
    const thumb = document.createElement("canvas");
    thumb.className = "block rounded-[0.55rem] shadow-[0_6px_14px_rgba(47,42,38,0.16)]";
    thumb.style.width = `${width}px`;
    thumb.style.height = `${height}px`;
    // Sebelum gambar kecilnya siap: warna latar desain.
    thumb.style.background = `linear-gradient(160deg, ${item.bg[0]}, ${item.bg[1]})`;
    thumb.setAttribute("aria-hidden", "true");
    option.append(thumb, text("span", "block leading-none", item.label));
    option.addEventListener("click", () => {
      if (!selected) {
        onChange(item.id);
      }
    });
    if (selected) {
      selectedOption = option;
    }
    row.append(option);
    return { item, thumb };
  });

  return {
    node: row,
    paint(assets) {
      const ratio = Math.min(2, Math.max(1, globalThis.devicePixelRatio || 1));
      const thumbFormat = { id: format.id, width: Math.round(width * ratio), height: Math.round(height * ratio) };
      options.forEach(({ item, thumb }) => {
        renderPromoImage(thumb, { format: thumbFormat, theme: item, data, assets });
      });
      // Desain terpilih tetap terlihat di deretan (kartu digambar ulang tiap pilihan berganti).
      if (selectedOption && row.scrollWidth > row.clientWidth) {
        row.scrollLeft = Math.max(0, selectedOption.offsetLeft - (row.clientWidth - selectedOption.offsetWidth) / 2);
      }
    },
  };
}

/** Kartu QR: QR besar dengan ajakan dan link, untuk dicetak. */
export function qrCard({ data, plans = [], planId = "", starting = null, onPlan }) {
  const card = toneCard("partner_tools_qr", "navy");
  const frame = document.createElement("div");
  frame.className = "grid min-h-[12rem] min-w-0 place-items-center rounded-[1.25rem] bg-[#eef2f5] p-4";
  const canvas = document.createElement("canvas");
  canvas.id = "partner_tools_qr_canvas";
  canvas.className = "hidden h-auto w-full max-w-[15rem] rounded-[0.9rem] shadow-[0_14px_30px_rgba(13,63,88,0.18)]";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", data.plan ? `QR code link Mitra Anda untuk ${data.plan.title}` : "QR code link Mitra Anda");
  const waiting = text("p", "text-xs font-semibold text-[var(--pb-text-muted)]", "Menyiapkan QR...");
  waiting.setAttribute("role", "status");
  frame.append(waiting, canvas);

  const download = button("partner_tools_qr_download", true, "download", "Unduh QR");
  download.disabled = true;
  prepareAssets().then((assets) => {
    if (!card.isConnected) {
      return;
    }
    renderQrCard(canvas, { link: data.link, linkText: data.linkText, name: data.name, offer: data.plan, assets });
    canvas.classList.remove("hidden");
    waiting.remove();
    download.disabled = false;
  }).catch(() => {
    waiting.textContent = "QR belum bisa dibuat. Muat ulang halaman ini.";
  });
  download.addEventListener("click", () => saveCanvas(canvas, `carlynk-qr-${slugPart(data.code)}${data.plan ? `-${slugPart(data.plan.id)}` : ""}.png`, download));

  card.append(
    sectionTitle({ icon: "link", tone: "navy", title: "QR Code", subtitle: "Pindai untuk membuka link Mitra Anda" }),
    ...planChoice({ id: "partner_tools_qr_plan", plans, value: planId, starting, onChange: onPlan }),
    frame,
    download,
    text("p", "text-xs leading-relaxed text-[var(--pb-text-muted)]", "Cetak di stiker, kartu nama, atau spanduk. Siapa pun yang memindainya membuka link Mitra Anda, jadi showroom yang mendaftar tercatat sebagai showroom Anda."),
  );
  return card;
}

/** Gambar di kanvas tampil layar penuh (latar hitam, X untuk menutup, bisa diperbesar). */
async function showFullScreen(canvas, fileName, trigger) {
  if (trigger.disabled) {
    return;
  }
  trigger.disabled = true;
  try {
    const url = URL.createObjectURL(await canvasToPngFile(canvas, fileName));
    const viewer = openPhotoViewer({ urls: [url], alt: canvas.getAttribute("aria-label") || "Gambar promosi", onClose: () => URL.revokeObjectURL(url) });
    if (!viewer) {
      URL.revokeObjectURL(url);
    }
  } catch (error) {
    showToast(error?.message || "Gambar belum bisa dibuka. Coba lagi.", { type: "error" });
  } finally {
    trigger.disabled = false;
  }
}

async function saveCanvas(canvas, fileName, trigger) {
  trigger.disabled = true;
  try {
    const file = await canvasToPngFile(canvas, fileName);
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast("Gambar diunduh.", { type: "success" });
  } catch (error) {
    showToast(error?.message || "Gambar belum bisa diunduh. Coba lagi.", { type: "error" });
  } finally {
    trigger.disabled = false;
  }
}

async function shareCanvas(canvas, fileName, trigger) {
  trigger.disabled = true;
  try {
    const file = await canvasToPngFile(canvas, fileName);
    if (!canShareFiles([file])) {
      await saveCanvas(canvas, fileName, trigger);
      return;
    }
    await navigator.share({ files: [file], title: "Carlynk" });
  } catch (error) {
    // Dibatalkan dari lembar bagikan: tidak perlu pesan.
    if (error?.name !== "AbortError") {
      showToast("Gambar belum bisa dibagikan. Unduh gambarnya, lalu kirim dari galeri.", { type: "error" });
    }
  } finally {
    trigger.disabled = false;
  }
}

/** HP yang bisa membagikan berkas gambar langsung ke WhatsApp. */
function canShareFiles(files = null) {
  try {
    if (typeof navigator === "undefined" || typeof navigator.share !== "function" || typeof navigator.canShare !== "function") {
      return false;
    }
    const sample = files ?? [new File([new Uint8Array([0])], "contoh.png", { type: "image/png" })];
    return navigator.canShare({ files: sample });
  } catch {
    return false;
  }
}

function button(id, primary, icon, labelText) {
  const node = document.createElement("button");
  node.type = "button";
  node.id = id;
  node.className = partnerButtonClass(primary);
  node.append(createIcon(icon, { className: "h-4 w-4" }), text("span", "", labelText));
  return node;
}

function label(value) {
  return text("p", "-mb-1.5 text-[11px] font-bold text-[var(--pb-text-muted)]", value);
}

export function settingsLink(id, onOpen, value) {
  const link = document.createElement("button");
  link.type = "button";
  link.id = id;
  link.className = "font-black underline underline-offset-2";
  link.textContent = value;
  link.addEventListener("click", () => onOpen?.());
  return link;
}

function slugPart(value) {
  return String(value ?? "mitra").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "mitra";
}
