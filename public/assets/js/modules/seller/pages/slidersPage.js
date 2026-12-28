import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { menuTitleNode } from "../state/sellerMenuLabels.js";
import { slidersResource } from "../../../resources/slidersResource.js";
import { Button } from "../../../ui/primitives/button.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { ModalHeaderFormActions } from "../../../ui/composites/modalHeaderFormActions.js";
import { SLIDER_COMPACT_CLASS, SLIDER_PHONE_SCOPE_CLASS, SliderBanner, sliderDesignArt } from "../../../ui/composites/sliderBanner.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { normalizeHeaderColor } from "../../../theme/showroomHeaderColor.js";
import { ShowroomPill, ShowroomSectionCard, ensureShowroomPageStyle } from "../components/sellerShowroomView.js";
import { SellerStatTiles } from "../components/sellerStatTiles.js";
import { ensureSellerSlidersStyle } from "../components/sellerSlidersStyle.js";
import { SLIDER_PREVIEW_ROOT_CLASS, createSellerSliderLivePreview } from "../components/sellerSliderLivePreview.js";

const WORKING_KEY = "sellerSliders";
const EDITOR_MODAL_KEY = "slrsld-editor";
const LIMIT_MODAL_KEY = "slrsld-limit";
const PREVIEW_MODAL_KEY = "slrsld-preview";
// Beranda pembeli menampilkan paling banyak 5 slider (buyerHomeSliderService.js).
const HOME_LIMIT = 5;
// Bingkai HP "Pratinjau di HP pembeli" milik form slider yang sedang terbuka.
let livePreview = null;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// Nama desain dan animasi dalam bahasa sehari-hari. Kuncinya sama dengan
// slider admin (SliderTemplateRegistry di server, sliderBanner.js).
// Desain bentuk (ui/composites/sliderBanner.js SLIDER_SHAPE_TEMPLATES):
// desain utamanya bentuk dan warna showroom, gambar hanya mengisi satu ruang.
const DESIGNS = [
  { value: "full_image", name: "Gambar penuh", text: "Hanya gambar. Judul dan tombol tidak tampil." },
  { value: "shape_triangle", name: "Segitiga", text: "Latar warna showroom, gambar di segitiga sudut kanan dengan garis emas." },
  { value: "shape_circle", name: "Lingkaran", text: "Latar terang, gambar di lingkaran berbingkai putih." },
  { value: "shape_slant", name: "Miring", text: "Latar gradasi warna showroom, gambar terpotong miring dengan garis emas." },
  { value: "shape_arch", name: "Jendela", text: "Latar krem, gambar di bingkai lengkung seperti jendela." },
  { value: "shape_wave", name: "Gelombang", text: "Latar warna showroom, gambar bertepi gelombang." },
];
// Desain lama yang tidak lagi ditawarkan; slider lama tetap tampil seperti dulu.
const OLD_DESIGN_NAMES = {
  elegant_gradient: "Gradasi",
  glassmorphism: "Kartu kaca",
  minimal_product: "Gambar dan teks",
};
const ANIMATIONS = [
  ["fade", "Memudar"],
  ["slide", "Bergeser"],
  ["zoom", "Membesar"],
  ["rise", "Naik"],
  ["none", "Tanpa animasi"],
];

/**
 * Slider (khusus pemilik showroom): slider Beranda pembeli showroom ini.
 * Selama ada slider yang tayang, Beranda pembeli showroom ini memakai slider
 * ini, bukan slider Carlynk. Setiap showroom boleh punya 1 slider (slider
 * arsip tidak dihitung); tambahannya lewat Add-on Slider di Langganan.
 * Batas penuh: Tambah Slider dan Pulihkan membuka popup batas, bukan form.
 * Aturan lengkap di app/Modules/Sliders/Services/ShowroomSliderService.php.
 */
export function SellerSlidersPage() {
  let root = null;
  let currentContext = null;
  let unsubscribe = null;
  const busy = { id: null };

  const rerender = () => {
    render(root, currentContext, actions, busy);
  };

  // Batas slider sudah terpakai: popup dengan overlay hitam yang mengarah ke
  // Add-on Slider di Langganan. Ditutup lewat "Nanti saja" (modal.js tidak
  // menutup popup dengan klik di luar atau Escape).
  const showLimitPopup = () => {
    openLimitPopup(currentLimit(), {
      onBilling: () => {
        closeModal({ notify: false });
        currentContext?.router?.navigate("/seller/billing");
      },
      onClose: () => closeModal({ notify: false }),
    });
  };

  const run = async (slider, task, fallback) => {
    const showroom = currentShowroom();
    if (!showroom?.id || busy.id) {
      return;
    }
    busy.id = slider?.id ?? "list";
    rerender();
    try {
      const result = await task(showroom.id);
      await reloadSliders(showroom.id);
      if (result?.message) {
        showToast(result.message, { type: "success" });
      }
    } catch (error) {
      showToast(errorMessage(error, fallback), { type: "error" });
    } finally {
      busy.id = null;
      rerender();
    }
  };

  const actions = {
    openCreate: () => (limitFull() ? showLimitPopup() : openEditor(null, actions)),
    openEdit: (slider) => openEditor(slider, actions),
    openPreview: (slider) => openPreview(slider),
    openBilling: () => currentContext?.router?.navigate("/seller/billing"),
    goHome: () => currentContext?.router?.navigate("/seller"),
    toggle: (slider) => run(slider, (showroomId) => slidersResource.mineToggle(showroomId, slider.id), "Status slider gagal diubah."),
    archive: (slider) => run(slider, (showroomId) => slidersResource.mineArchive(showroomId, slider.id), "Slider gagal diarsipkan."),
    restore: (slider) => (limitFull()
      ? showLimitPopup()
      : run(slider, (showroomId) => slidersResource.mineRestore(showroomId, slider.id), "Slider gagal dipulihkan.")),
    move: (slider, direction) => {
      const ordered = sortSliders(currentSliders().filter((item) => !isArchived(item)));
      const index = ordered.findIndex((item) => Number(item.id) === Number(slider.id));
      const target = direction === "up" ? index - 1 : index + 1;
      if (index < 0 || target < 0 || target >= ordered.length) {
        return;
      }
      [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
      run(slider, async (showroomId) => {
        await slidersResource.mineReorder(showroomId, ordered.map((item, itemIndex) => ({ id: item.id, sort_order: (itemIndex + 1) * 10 })));
        return { message: "Urutan slider disimpan." };
      }, "Urutan slider gagal disimpan.");
    },
    async uploadImage(file) {
      const showroom = currentShowroom();
      const problem = imageFileProblem(file);
      if (problem) {
        throw new Error(problem);
      }
      const asset = await slidersResource.mineUploadImage(showroom.id, file);
      const url = asset?.url ?? asset?.path ?? "";
      if (!url) {
        throw new Error("Gambar gagal diunggah. Coba lagi.");
      }
      return url;
    },
    async save(slider, payload) {
      const showroom = currentShowroom();
      if (!showroom?.id) {
        throw new Error("Showroom belum tersedia.");
      }
      const result = slider?.id
        ? await slidersResource.mineUpdate(showroom.id, slider.id, payload)
        : await slidersResource.mineCreate(showroom.id, payload);
      await reloadSliders(showroom.id);
      closeModal({ notify: false });
      releaseLivePreview();
      showToast(result.message || "Slider disimpan.", { type: "success" });
    },
  };

  return createPageLifecycle({
    mount(context) {
      currentContext = context;
      ensureShowroomPageStyle();
      ensureSellerSlidersStyle();
      root = document.createElement("div");
      rerender();
      return root;
    },
    hydrate(context) {
      currentContext = context;
      rerender();
    },
    bindEvents(context) {
      currentContext = context;
      let lastSignature = "";
      unsubscribe = appStore.subscribe(() => {
        const signature = JSON.stringify([
          appStore.get(`working.${WORKING_KEY}.sliders.hydratedAt`, 0),
          appStore.get(`working.${WORKING_KEY}.showroom.hydratedAt`, 0),
        ]);
        if (signature !== lastSignature) {
          lastSignature = signature;
          rerender();
        }
      });
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
      closeModal({ notify: false });
      releaseLivePreview();
    },
  });
}

async function reloadSliders(showroomId) {
  const data = await slidersResource.mineList(showroomId);
  appStore.patchState(`working.${WORKING_KEY}.sliders`, { data, hydratedAt: Date.now() }, "seller:sliders-reloaded");
}

function currentShowroom() {
  return appStore.get(`working.${WORKING_KEY}.showroom.data`, null);
}

function currentPayload() {
  return appStore.get(`working.${WORKING_KEY}.sliders.data`, null);
}

function currentSliders() {
  const sliders = currentPayload()?.sliders;
  return Array.isArray(sliders) ? sliders.filter(Boolean) : [];
}

/**
 * Batas slider dari server ({ max, used, free, addon_quantity, remaining });
 * tanpa data dari server dihitung sendiri dengan 1 slider gratis.
 */
function currentLimit() {
  const limit = currentPayload()?.limit;
  if (limit && Number.isFinite(Number(limit.max))) {
    return {
      max: Number(limit.max),
      used: Number(limit.used) || 0,
      free: Number(limit.free) || 1,
      addon: Number(limit.addon_quantity) || 0,
      remaining: Math.max(0, Number(limit.remaining) || 0),
    };
  }
  const used = currentSliders().filter((slider) => !isArchived(slider)).length;
  return { max: 1, used, free: 1, addon: 0, remaining: Math.max(0, 1 - used) };
}

function limitFull() {
  return currentLimit().remaining <= 0;
}

/** "1 slider gratis" / "1 slider gratis + 2 dari Add-on Slider". */
function limitSourceText(limit) {
  return limit.addon > 0
    ? `${limit.free} slider gratis + ${limit.addon} dari Add-on Slider`
    : `${limit.free} slider gratis untuk setiap showroom`;
}

function render(root, context, actions, busy) {
  if (!root || !context) {
    return;
  }

  const showroom = currentShowroom();
  const payload = currentPayload();
  const loading = !payload;
  const sliders = sortSliders(currentSliders());
  const states = sliderStates(sliders);
  const limit = currentLimit();

  const layout = node("section", "slrsld_page_section", "slrs slrsld");
  layout.dataset.ds = "seller.sliders.page";
  layout.append(pageHeader(actions, { canCreate: !loading && !payload?.loadFailed && Boolean(showroom?.id) }));

  if (payload?.loadFailed) {
    const error = node("p", "slrsld_error_section", "slrsld-msg");
    error.setAttribute("role", "alert");
    error.textContent = "Slider gagal dimuat. Muat ulang halaman ini.";
    layout.append(error);
  }

  if (!loading && !payload?.loadFailed) {
    layout.append(summaryCard(sliders, states, limit, actions));
  }

  layout.append(listCard({ sliders, states, loading, busy, actions }));
  root.replaceChildren(layout);
}

function pageHeader(actions, { canCreate }) {
  const wrap = node("div", "slrsld_header", "slrsld-head");
  const header = node("header", "slrsld_page_header", "slrs-head");
  const crumb = textNode("p", "slrs-crumb", "");
  const home = document.createElement("button");
  home.type = "button";
  home.id = "slrsld_dashboard_button";
  home.className = "slrs-crumb-link";
  home.textContent = "Home";
  home.addEventListener("click", actions.goHome);
  crumb.append(home, document.createTextNode(" / "), menuTitleNode(appStore, "span", "", "seller.sliders", "Slider"));
  header.append(crumb, menuTitleNode(appStore, "h1", "slrs-title", "seller.sliders", "Slider"));
  wrap.append(header);
  if (canCreate) {
    const create = Button({ id: "slrsld_create_button", label: "Tambah Slider", onClick: actions.openCreate, designHook: "shared.button.primary" });
    create.prepend(createIcon("plus", { className: "h-4 w-4" }));
    wrap.append(create);
  }
  return wrap;
}

function summaryCard(sliders, states, limit, actions) {
  const live = sliders.filter((slider) => states.get(slider.id)?.key === "live").length;
  const archived = sliders.filter(isArchived).length;
  const inactive = sliders.filter((slider) => !isArchived(slider) && !slider.is_active).length;
  const { card, body } = ShowroomSectionCard({
    id: "slrsld_summary_section",
    icon: "image",
    title: "Beranda pembeli",
    note: live
      ? "Beranda pembeli showroom Anda memakai slider di bawah ini, bukan slider Carlynk."
      : "Belum ada slider yang tayang, jadi Beranda pembeli showroom Anda memakai slider Carlynk.",
  });
  body.append(SellerStatTiles({
    id: "slrsld_summary_tiles",
    items: [
      { id: "slrsld_summary_live", tone: "main", icon: "image", label: "Tayang di Beranda", value: String(Math.min(live, HOME_LIMIT)), help: `Paling banyak ${HOME_LIMIT} slider, urut dari atas` },
      { id: "slrsld_summary_limit", tone: "indigo", icon: "sort", label: "Batas slider", value: `${limit.used}/${limit.max}`, help: limitSourceText(limit) },
      { id: "slrsld_summary_inactive", tone: "slate", icon: "eyeSlash", label: "Nonaktif", value: String(inactive) },
      { id: "slrsld_summary_archived", tone: "orange", icon: "folder", label: "Diarsipkan", value: String(archived) },
    ],
  }));

  // Batas penuh: arahkan ke Add-on Slider sebelum pemilik menekan Tambah.
  if (limit.remaining <= 0) {
    const full = node("div", "slrsld_limit_note", "slrsld-limit");
    full.append(
      createIcon("info"),
      textNode("p", "", limit.used > limit.max
        ? `Slider Anda ${limit.used}, melebihi batas ${limit.max}. Slider tambahan diarsipkan otomatis saat tagihan paket berikutnya lunas, kecuali Anda menambah Add-on Slider.`
        : `Batas ${limit.max} slider sudah terpakai. Arsipkan slider lain atau tambah batasnya dengan Add-on Slider.`),
    );
    const billing = Button({ id: "slrsld_limit_billing_button", label: "Lihat Add-on Slider", variant: "netral", onClick: actions.openBilling });
    full.append(billing);
    body.append(full);
  }
  return card;
}

function listCard({ sliders, states, loading, busy, actions }) {
  const count = ShowroomPill(loading ? "" : `${sliders.length} slider`, "info");
  count.id = "slrsld_count_pill";
  count.hidden = loading || !sliders.length;
  const { card, body } = ShowroomSectionCard({
    id: "slrsld_list_section",
    icon: "sort",
    title: "Daftar slider",
    note: loading ? "Memuat slider..." : "",
    aside: count,
  });

  if (!loading && !sliders.length) {
    const empty = node("p", "slrsld_empty_note", "slrsld-note");
    empty.append(createIcon("info"), textNode("span", "", "Belum ada slider. Tekan Tambah Slider untuk membuat slider pertama Beranda pembeli showroom Anda."));
    body.append(empty);
    return card;
  }

  const list = node("ul", "slrsld_list", "slrsld-list");
  const movable = sliders.filter((slider) => !isArchived(slider));
  sliders.forEach((slider) => {
    list.append(sliderRow(slider, {
      state: states.get(slider.id),
      busy: busy.id !== null,
      isFirst: movable[0]?.id === slider.id,
      isLast: movable[movable.length - 1]?.id === slider.id,
      actions,
    }));
  });
  body.append(list);
  return card;
}

function sliderRow(slider, { state, busy, isFirst, isLast, actions }) {
  const archived = isArchived(slider);
  const row = node("li", `slrsld_row_${slider.id}`, `slrsld-row${state?.key === "live" ? "" : " is-muted"}`);

  const thumb = node("span", "", "slrsld-thumb");
  if (slider.image_url) {
    const image = document.createElement("img");
    image.src = imageUrl(slider.image_url);
    image.alt = "";
    image.loading = "lazy";
    image.addEventListener("error", () => thumb.replaceChildren(createIcon("image")), { once: true });
    thumb.append(image);
  } else {
    thumb.append(createIcon("image"));
  }

  const copy = node("div", "", "slrsld-copy");
  const meta = node("div", "", "slrsld-meta");
  const pill = ShowroomPill(state?.label ?? "", state?.tone ?? "info");
  pill.id = `slrsld_status_${slider.id}`;
  meta.append(pill, textNode("span", "", `${designName(slider.template_key)} · ${scheduleText(slider)}`));
  copy.append(textNode("p", "slrsld-title", slider.title || "Tanpa judul"), meta);

  const buttons = node("div", "", "slrsld-actions");
  const add = (button) => {
    button.disabled = button.disabled || busy;
    buttons.append(button);
  };
  add(Button({ id: `slrsld_preview_button_${slider.id}`, label: "Lihat", variant: "netral", onClick: () => actions.openPreview(slider) }));
  if (!archived) {
    add(Button({ id: `slrsld_edit_button_${slider.id}`, label: "Ubah", variant: "netral", onClick: () => actions.openEdit(slider) }));
    add(Button({
      id: `slrsld_toggle_button_${slider.id}`,
      label: slider.is_active ? "Nonaktifkan" : "Aktifkan",
      onClick: () => actions.toggle(slider),
    }));
  }
  if (archived) {
    add(Button({ id: `slrsld_restore_button_${slider.id}`, label: "Pulihkan", variant: "ya", onClick: () => actions.restore(slider) }));
  }
  if (!archived) {
    add(Button({ id: `slrsld_archive_button_${slider.id}`, label: "Arsipkan", variant: "tidak", onClick: () => actions.archive(slider) }));
  }
  if (!archived) {
    const order = node("span", "", "slrsld-order");
    const up = Button({ id: `slrsld_move_up_button_${slider.id}`, label: "", variant: "netral", disabled: isFirst || busy, onClick: () => actions.move(slider, "up") });
    up.setAttribute("aria-label", `Naikkan ${slider.title || "slider"}`);
    up.title = "Naikkan";
    up.append(createIcon("chevron-down", { className: "slrsld-up h-3.5 w-3.5" }));
    const down = Button({ id: `slrsld_move_down_button_${slider.id}`, label: "", variant: "netral", disabled: isLast || busy, onClick: () => actions.move(slider, "down") });
    down.setAttribute("aria-label", `Turunkan ${slider.title || "slider"}`);
    down.title = "Turunkan";
    down.append(createIcon("chevron-down", { className: "h-3.5 w-3.5" }));
    order.append(up, down);
    buttons.append(order);
  }

  row.append(thumb, copy, buttons);
  return row;
}

/**
 * Status tiap slider seperti yang dilihat pembeli. Urutannya sama dengan
 * server (sort_order lalu id terbaru): 5 slider tayang teratas yang tampil.
 */
function sliderStates(sliders) {
  const states = new Map();
  const now = Date.now();
  let liveCount = 0;
  sliders.forEach((slider) => {
    if (isArchived(slider)) {
      states.set(slider.id, { key: "archived", label: "Diarsipkan", tone: "bad" });
      return;
    }
    if (!slider.is_active) {
      states.set(slider.id, { key: "inactive", label: "Nonaktif", tone: "info" });
      return;
    }
    const start = parseDate(slider.start_at);
    const end = parseDate(slider.end_at);
    if (start && start.getTime() > now) {
      states.set(slider.id, { key: "scheduled", label: "Terjadwal", tone: "info" });
      return;
    }
    if (end && end.getTime() < now) {
      states.set(slider.id, { key: "ended", label: "Selesai tayang", tone: "warn" });
      return;
    }
    liveCount += 1;
    states.set(slider.id, liveCount > HOME_LIMIT
      ? { key: "overflow", label: `Tidak muat (maks. ${HOME_LIMIT})`, tone: "warn" }
      : { key: "live", label: "Tayang", tone: "ok" });
  });
  return states;
}

function openLimitPopup(limit, { onBilling, onClose }) {
  const popup = node("section", "slrsld_limit_popup", "slrsld-lock");
  popup.setAttribute("role", "dialog");
  popup.setAttribute("aria-modal", "true");
  popup.setAttribute("aria-labelledby", "slrsld_limit_popup_title");
  popup.setAttribute("aria-describedby", "slrsld_limit_popup_text");
  // Fokus awal di popup, bukan di tombol: pembaca layar membaca popupnya,
  // dan di HP tidak muncul garis fokus di tombol.
  popup.tabIndex = -1;

  // Gambar kecil: slider Beranda dengan angka batasnya.
  const art = node("div", "", "slrsld-lock-art");
  art.setAttribute("aria-hidden", "true");
  const screen = node("div", "", "slrsld-lock-screen");
  const photo = node("span", "", "slrsld-lock-photo");
  photo.append(createIcon("image"));
  screen.append(
    node("span", "", "slrsld-lock-line is-1"),
    node("span", "", "slrsld-lock-line is-2"),
    node("span", "", "slrsld-lock-cta"),
    photo,
  );
  const badge = node("span", "", "slrsld-lock-badge is-count");
  badge.textContent = `${Math.min(limit.used, limit.max)}/${limit.max}`;
  art.append(screen, badge);

  const title = textNode("h2", "slrsld-lock-title", "Batas slider Anda sudah terpakai");
  title.id = "slrsld_limit_popup_title";
  const text = textNode("p", "slrsld-lock-text", `Showroom Anda bisa punya ${limit.max} slider (${limitSourceText(limit)}), dan semuanya sudah dipakai.`);
  text.id = "slrsld_limit_popup_text";

  const list = node("ul", "slrsld_limit_popup_list", "slrsld-lock-list");
  [
    "Tambah jumlah slider dengan Add-on Slider di halaman Langganan",
    "Add-on dibayar per bulan, mengikuti masa aktif paket Anda",
    "Atau arsipkan slider lain: slider arsip tidak dihitung",
  ].forEach((item) => {
    const row = document.createElement("li");
    row.append(createIcon("circleCheck"), textNode("span", "", item));
    list.append(row);
  });

  const actions = node("div", "", "slrsld-lock-actions");
  const billing = document.createElement("button");
  billing.type = "button";
  billing.id = "slrsld_limit_billing_button_popup";
  billing.className = "slrsld-lock-primary";
  billing.append(textNode("span", "", "Lihat Add-on Slider"), createIcon("arrowRight"));
  billing.addEventListener("click", onBilling);
  const close = document.createElement("button");
  close.type = "button";
  close.id = "slrsld_limit_close_button";
  close.className = "slrsld-lock-secondary";
  close.textContent = "Nanti saja";
  close.addEventListener("click", onClose);
  actions.append(billing, close);

  popup.append(art, title, text, list, actions);
  openModal(popup, {
    key: LIMIT_MODAL_KEY,
    title: "",
    footer: null,
    hideClose: true,
    panelId: "slrsld_limit_popup_panel",
    bodyId: "slrsld_limit_popup_body",
    panelClassName: "slrsld-lock-panel",
    rootClassName: "slrsld-lock-root",
    bodyClassName: "slrsld-lock-body modal-scrollbar min-h-0 flex-1 overflow-y-auto",
  });
  setTimeout(() => popup.isConnected && popup.focus({ preventScroll: true }), 60);
}

function openPreview(slider) {
  const wrap = node("section", "slrsld_preview_body", "slrsld-modal slrsld-preview");
  wrap.append(phoneFrame(SliderBanner({
    // SliderBanner melewatkan slider nonaktif; pratinjau tetap menampilkannya.
    sliders: [{ ...slider, is_active: true }],
    idPrefix: "slrsld_preview",
    context: "buyer",
    onNavigate: () => {},
    // Pratinjau: tombol slider tidak membuka apa pun.
    resolveCtaUrl: () => "",
  })));
  const note = node("p", "", "slrsld-note");
  note.append(createIcon("info"), textNode("span", "", "Beginilah slider ini tampil di Beranda pembeli showroom Anda di HP."));
  wrap.append(note);
  openModal(wrap, {
    key: PREVIEW_MODAL_KEY,
    title: slider.title || "Pratinjau slider",
    size: "lg",
    panelId: "slrsld_preview_modal_section",
  });
}

function releaseLivePreview() {
  livePreview?.destroy();
  livePreview = null;
}

function openEditor(slider, actions) {
  const showroom = currentShowroom();
  releaseLivePreview();
  livePreview = createSellerSliderLivePreview({ showroom });
  const phonePreview = livePreview;
  const formId = "slrsld_editor_form";
  const form = document.createElement("form");
  form.id = formId;
  form.noValidate = true;
  form.className = "slrsld-modal slrsld-ed";
  form.dataset.ds = "seller.sliders.editor";

  // Pesan salah menempel di atas isi form, jadi tetap terlihat saat form digulir.
  const error = node("p", "slrsld_editor_error_section", "slrsld-msg slrsld-ed-error");
  error.setAttribute("role", "alert");
  error.hidden = true;

  const draft = {
    template_key: slider?.template_key ?? "full_image",
    animation_key: slider?.animation_key ?? "fade",
    image_url: slider?.image_url ?? "",
  };

  const title = input("slrsld_editor_title_input", slider?.title ?? "", "Contoh: Promo akhir tahun");
  title.maxLength = 180;
  const description = document.createElement("textarea");
  description.id = "slrsld_editor_description_input";
  description.className = "slrsld-input";
  description.rows = 3;
  description.maxLength = 1000;
  description.placeholder = "Contoh: DP mulai 10% untuk semua mobil keluarga.";
  description.value = slider?.description ?? slider?.body_text ?? "";

  const imageInput = input("slrsld_editor_image_url_input", draft.image_url, "https://...");
  const imageAlt = input("slrsld_editor_image_alt_input", slider?.image_alt ?? "", "Contoh: Deretan mobil keluarga di showroom");
  imageAlt.maxLength = 180;
  const ctaText = input("slrsld_editor_cta_text_input", slider?.cta_text ?? "", "Lihat Detail");
  ctaText.maxLength = 80;
  const catalogPath = showroom?.slug ? `/${showroom.slug}` : "";
  const ctaUrl = input("slrsld_editor_cta_url_input", slider?.cta_url ?? "", catalogPath || "/nama-showroom");
  ctaUrl.maxLength = 300;

  // Animasi: pilihan bulat dari radio asli, jadi tombol panah keyboard tetap jalan.
  const animationLabel = textNode("span", "slrsld-label", "Animasi");
  animationLabel.id = "slrsld_editor_animation_label";
  const animation = node("div", "slrsld_editor_animation_input", "slrsld-chips");
  animation.setAttribute("role", "radiogroup");
  animation.setAttribute("aria-labelledby", animationLabel.id);
  ANIMATIONS.forEach(([value, label]) => {
    const chip = document.createElement("label");
    chip.className = "slrsld-chip";
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "slrsld_editor_animation";
    radio.id = `slrsld_editor_animation_${value}`;
    radio.value = value;
    radio.checked = value === draft.animation_key;
    chip.append(radio, textNode("span", "", label));
    animation.append(chip);
  });
  const animationField = node("div", "", "slrsld-field");
  animationField.append(animationLabel, animation);
  const animationValue = () => animation.querySelector("input:checked")?.value ?? "fade";

  const startAt = input("slrsld_editor_start_at_input", toDateTimeLocal(slider?.start_at), "");
  startAt.type = "datetime-local";
  const endAt = input("slrsld_editor_end_at_input", toDateTimeLocal(slider?.end_at), "");
  endAt.type = "datetime-local";
  const order = input("slrsld_editor_sort_order_input", String(slider?.sort_order ?? nextSortOrder()), "10");
  order.type = "number";
  order.min = "0";
  order.inputMode = "numeric";
  order.classList.add("is-short");
  const active = document.createElement("input");
  active.id = "slrsld_editor_active_input";
  active.type = "checkbox";
  active.className = "slrsld-switch-input";
  active.setAttribute("role", "switch");
  active.checked = slider ? Boolean(slider.is_active) : true;

  const collect = () => ({
    title: title.value.trim(),
    description: description.value.trim(),
    image_url: imageInput.value.trim(),
    image_alt: imageAlt.value.trim(),
    template_key: draft.template_key,
    animation_key: animationValue(),
    cta_text: ctaText.value.trim(),
    // Link kosong = katalog showroom ini.
    cta_url: ctaUrl.value.trim() || catalogPath,
    start_at: startAt.value,
    end_at: endAt.value,
    is_active: active.checked,
    sort_order: Math.max(0, Number.parseInt(order.value, 10) || 0),
  });

  // Pratinjau kecil (layar sempit): tepat di bawah bagian Gambar, dengan tombol
  // yang membuka Beranda pembeli di bingkai HP. Di layar lebar bingkai HP itu
  // sudah tampil di samping form, jadi kartu ini disembunyikan.
  const preview = node("section", "slrsld_editor_preview", "slrsld-preview slrsld-ed-preview");
  preview.setAttribute("aria-label", "Pratinjau slider");
  const previewHead = node("div", "", "slrsld-ed-preview-head");
  previewHead.append(
    textNode("span", "slrsld-ed-preview-title", "Pratinjau"),
    phonePreview.openButton(),
  );
  const previewStage = node("div", "slrsld_editor_preview_stage", "slrsld-ed-stage");
  const previewNote = textNode("p", "slrsld-ed-preview-note", "");
  preview.append(previewHead, previewStage, previewNote);
  const refreshPreview = () => {
    const values = collect();
    setDesignPhotos(designs, values.image_url);
    // Bingkai HP: slider yang sedang diisi, nonaktif pun tetap dipratinjau.
    phonePreview.update({
      id: slider?.id ?? "baru",
      ...values,
      title: values.title || "Judul slider",
      description: values.description || "Keterangan slider tampil di sini.",
      body_text: values.description,
      is_active: true,
    });
    // Tanpa gambar, slider pembeli hanya kotak gelap: tampilkan petunjuk saja.
    if (!values.image_url) {
      const empty = node("div", "slrsld_editor_preview_empty", "slrsld-ed-empty");
      empty.append(createIcon("eye"), textNode("span", "", "Pratinjau tampil di sini setelah gambar dipilih."));
      previewStage.replaceChildren(empty);
      previewNote.hidden = true;
      return;
    }
    previewNote.hidden = false;
    previewStage.replaceChildren(phoneFrame(SliderBanner({
      sliders: [{
        id: slider?.id ?? "baru",
        ...values,
        title: values.title || "Judul slider",
        description: values.description || "Keterangan slider tampil di sini.",
        body_text: values.description,
        // Sakelar Tampilkan mati tetap dipratinjau (SliderBanner melewatkan slider nonaktif).
        is_active: true,
      }],
      idPrefix: "slrsld_live",
      context: "buyer",
      onNavigate: () => {},
      resolveCtaUrl: () => "",
    })));
  };
  previewNote.textContent = "Sama seperti slider di Beranda HP pembeli showroom Anda.";

  const designs = node("div", "slrsld_editor_designs", "slrsld-designs");
  // Warna gambar desain = warna slider di Beranda pembeli (warna header showroom).
  const designTone = normalizeHeaderColor(showroom?.header_color);
  if (designTone) {
    designs.style.setProperty("--pb-slider-tone", designTone);
  }
  designs.setAttribute("role", "radiogroup");
  designs.setAttribute("aria-label", "Desain slider");
  const designHint = node("p", "slrsld_editor_design_hint", "slrsld-note slrsld-ed-design-hint");
  const designHintText = textNode("span", "", "");
  designHint.append(createIcon("info"), designHintText);
  const designButtons = DESIGNS.map((design) => {
    const button = document.createElement("button");
    button.type = "button";
    button.id = `slrsld_editor_design_${design.value}`;
    button.className = "slrsld-design";
    button.setAttribute("role", "radio");
    button.append(designArt(design.value), textNode("span", "slrsld-design-name", design.name), createIcon("circleCheck", { className: "slrsld-design-check" }));
    button.addEventListener("click", () => selectDesign(design.value));
    designs.append(button);
    return [design.value, button];
  });
  const selectDesign = (value) => {
    draft.template_key = value;
    syncDesigns();
    refreshPreview();
  };
  designs.addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) {
      return;
    }
    event.preventDefault();
    const index = Math.max(0, DESIGNS.findIndex((design) => design.value === draft.template_key));
    const next = DESIGNS[(index + step + DESIGNS.length) % DESIGNS.length];
    selectDesign(next.value);
    document.getElementById(`slrsld_editor_design_${next.value}`)?.focus();
  });

  const textGroup = node("div", "slrsld_editor_text_group", "slrsld-pair");
  textGroup.append(
    field("Teks tombol", ctaText, { hint: "Kosongkan untuk \"Lihat Detail\"." }),
    field("Link tombol", ctaUrl, { hint: catalogPath ? "Kosongkan untuk membuka katalog Anda. Boleh juga alamat https://..." : "Contoh: /nama-showroom atau https://..." }),
  );

  const syncDesigns = () => {
    designButtons.forEach(([value, button]) => {
      const on = value === draft.template_key;
      button.classList.toggle("is-active", on);
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.tabIndex = on ? 0 : -1;
    });
    const design = DESIGNS.find((item) => item.value === draft.template_key);
    // Slider dengan desain lama: belum ada pilihan yang menyala, tombol pertama tetap bisa difokus.
    if (!design) {
      designButtons[0][1].tabIndex = 0;
    }
    const fullImage = draft.template_key === "full_image";
    designHintText.textContent = !design
      ? `Slider ini memakai desain lama "${OLD_DESIGN_NAMES[draft.template_key] ?? "Gradasi"}". Pilih salah satu desain di atas untuk menggantinya.`
      : fullImage
        ? `${design.text} Judul tetap diisi untuk daftar slider Anda dan pembaca layar.`
        : `${design.text} Warnanya mengikuti warna header showroom Anda.`;
    textGroup.hidden = fullImage;
  };

  const upload = uploadField({
    initialUrl: draft.image_url,
    onUploadImage: actions.uploadImage,
    onUploaded: (url) => {
      imageInput.value = url;
      imageInput.removeAttribute("aria-invalid");
      refreshPreview();
    },
  });

  // Alamat gambar terisi sendiri setelah unggah, jadi disimpan di bagian lipat.
  const more = document.createElement("details");
  more.id = "slrsld_editor_image_more";
  more.className = "slrsld-more";
  more.open = Boolean(slider?.image_alt);
  const moreSummary = document.createElement("summary");
  moreSummary.append(createIcon("link"), textNode("span", "", "Alamat dan keterangan gambar"), createIcon("chevron-down", { className: "slrsld-more-chevron" }));
  const moreBody = node("div", "", "slrsld-more-body");
  moreBody.append(
    field("Alamat gambar", imageInput, { hint: "Terisi sendiri setelah unggah. Boleh juga alamat gambar https://..." }),
    field("Keterangan gambar", imageAlt, { hint: "Dibacakan untuk pengguna pembaca layar. Boleh dikosongkan." }),
  );
  more.append(moreSummary, moreBody);

  const schedule = node("div", "slrsld_editor_schedule", "slrsld-pair");
  schedule.append(field("Mulai tayang", startAt), field("Selesai tayang", endAt));

  const activeWrap = document.createElement("label");
  activeWrap.className = "slrsld-switch";
  const activeCopy = textNode("span", "slrsld-switch-copy", "");
  activeCopy.append(
    textNode("span", "slrsld-switch-title", "Tampilkan di Beranda"),
    textNode("span", "slrsld-hint", "Matikan untuk menyimpan slider tanpa menampilkannya."),
  );
  activeWrap.append(activeCopy, active);

  const imageStep = step(1, "Gambar slider", "Wajib. Ukuran 1600 x 670 piksel paling pas.", upload.node, more);
  const designStep = step(2, "Desain", "Pilih tampilan dan cara slider muncul.", designs, designHint, animationField);
  const contentStep = step(3, "Isi slider", "Judul wajib diisi. Teks lain tampil sesuai desain.", field("Judul", title, { need: "wajib" }), field("Keterangan", description), textGroup);
  const timeStep = step(
    4,
    "Tayang",
    "Atur kapan slider tampil dan urutannya.",
    activeWrap,
    schedule,
    textNode("p", "slrsld-hint", "Kosongkan tanggal agar slider selalu tayang selama aktif."),
    field("Urutan", order, { hint: "Angka kecil tampil lebih dulu. Bisa juga diatur dengan panah di daftar slider." }),
  );

  const main = node("div", "", "slrsld-ed-main");
  main.append(imageStep, designStep, contentStep, timeStep);
  const layout = node("div", "", "slrsld-ed-layout");
  layout.append(preview, main);
  form.append(error, layout);

  [title, description, ctaText, ctaUrl].forEach((control) => {
    control.addEventListener("input", () => {
      control.removeAttribute("aria-invalid");
      refreshPreview();
    });
  });
  imageInput.addEventListener("input", () => {
    imageInput.removeAttribute("aria-invalid");
    upload.showImage(imageInput.value.trim());
    refreshPreview();
  });
  animation.addEventListener("change", refreshPreview);
  // Pesan salah hilang begitu isiannya diubah (mis. gambar sudah diunggah).
  form.addEventListener("input", () => { error.hidden = true; });
  form.addEventListener("change", () => { error.hidden = true; });
  syncDesigns();
  refreshPreview();

  const showError = (message, control = null) => {
    error.textContent = message;
    error.hidden = false;
    if (control) {
      control.setAttribute("aria-invalid", "true");
      control.focus();
    }
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.hidden = true;
    const values = collect();
    if (!values.title) {
      showError("Judul slider wajib diisi.", title);
      return;
    }
    if (!values.image_url) {
      imageInput.setAttribute("aria-invalid", "true");
      upload.markMissing();
      showError("Gambar slider wajib diunggah.");
      upload.focus();
      return;
    }
    if (values.start_at && values.end_at && Date.parse(values.end_at) < Date.parse(values.start_at)) {
      showError("Selesai tayang tidak boleh lebih awal dari mulai tayang.", endAt);
      return;
    }
    const submit = document.getElementById("slrsld_editor_modal_submit_button");
    if (submit) {
      submit.disabled = true;
      submit.textContent = "Menyimpan...";
    }
    try {
      await actions.save(slider, values);
    } catch (saveError) {
      showError(errorMessage(saveError, "Slider gagal disimpan."));
      showToast(errorMessage(saveError, "Slider gagal disimpan."), { type: "error" });
      if (submit) {
        submit.disabled = false;
        submit.textContent = "Simpan Slider";
      }
    }
  });

  openModal(form, {
    key: EDITOR_MODAL_KEY,
    title: slider?.id ? "Ubah slider" : "Tambah slider",
    description: "Slider tampil di Beranda pembeli showroom Anda.",
    size: "xl",
    panelId: "slrsld_editor_modal_section",
    bodyId: "slrsld_editor_modal_body_section",
    headerId: "slrsld_editor_modal_header_section",
    panelClassName: "slrsld-ed-panel",
    rootClassName: SLIDER_PREVIEW_ROOT_CLASS,
    onClose: () => releaseLivePreview(),
    footerNode: () => ModalHeaderFormActions({
      formId,
      idPrefix: "slrsld_editor_modal",
      submitLabel: "Simpan Slider",
      onCancel: () => closeModal(),
    }),
  });
  phonePreview.mount(document.querySelector("#modal-root"));
}

// Gambar kecil tiap desain, digambar dengan CSS (sellerSlidersStyle.js .slrsld-art).
// Foto contoh untuk gambar desain selama gambar slider belum dipilih
// (images/contoh-mobil, sama dengan halaman Produk).
const SAMPLE_PHOTO = `${/^(.*\/assets\/(?:v-[^/]+\/)?)/.exec(import.meta.url)?.[1] ?? ""}images/contoh-mobil/innova.webp`;

/**
 * Gambar kecil tiap desain: bentuk yang sama dengan slider aslinya
 * (ui/composites/sliderBanner.js sliderDesignArt), dengan foto contoh atau
 * gambar slider yang sedang diisi.
 */
function designArt(templateKey) {
  const art = node("span", "", `slrsld-art is-${templateKey}`);
  art.setAttribute("aria-hidden", "true");
  art.append(sliderDesignArt(templateKey, SAMPLE_PHOTO));
  const image = art.querySelector("img.pb-shape-img");
  // Alamat gambar yang salah: kembali ke foto contoh, bukan kotak kosong.
  image?.addEventListener("error", () => {
    if (image.getAttribute("src") !== SAMPLE_PHOTO) {
      image.src = SAMPLE_PHOTO;
    }
  });
  return art;
}

/** Foto di gambar desain mengikuti gambar slider (atau foto contoh bila belum ada). */
function setDesignPhotos(container, imageUrl) {
  const url = String(imageUrl ?? "").trim() || SAMPLE_PHOTO;
  for (const image of container.querySelectorAll(".slrsld-art img.pb-shape-img")) {
    if (image.dataset.url !== url) {
      image.dataset.url = url;
      image.src = url;
    }
  }
}

const UPLOAD_HINT = "JPG, PNG, atau WebP, paling besar 5 MB.";

function uploadField({ initialUrl, onUploadImage, onUploaded }) {
  const wrap = node("div", "slrsld_editor_upload", "slrsld-upload");
  const fileInput = document.createElement("input");
  fileInput.id = "slrsld_editor_image_file_input";
  fileInput.type = "file";
  fileInput.className = "slrsld-file-input";
  fileInput.accept = "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";
  fileInput.setAttribute("aria-label", "Pilih gambar slider");
  // Seluruh kotak gambar bisa diketuk untuk memilih gambar.
  const thumb = document.createElement("label");
  thumb.id = "slrsld_editor_upload_thumb";
  thumb.className = "slrsld-upload-thumb";
  thumb.htmlFor = fileInput.id;
  thumb.setAttribute("aria-hidden", "true");
  const bar = node("div", "", "slrsld-upload-bar");
  const button = document.createElement("label");
  button.id = "slrsld_editor_upload_button";
  button.className = "slrsld-upload-button";
  button.htmlFor = fileInput.id;
  const buttonText = textNode("span", "", "Pilih gambar");
  button.append(createIcon("upload"), buttonText);
  const status = textNode("span", "slrsld-upload-status", UPLOAD_HINT);
  status.id = "slrsld_editor_upload_status";
  status.setAttribute("aria-live", "polite");
  fileInput.setAttribute("aria-describedby", status.id);
  bar.append(fileInput, button, status);
  wrap.append(thumb, bar);

  const setStatus = (text, state = "") => {
    status.textContent = text;
    status.dataset.state = state;
  };
  const showImage = (url) => {
    thumb.replaceChildren();
    wrap.classList.toggle("has-image", Boolean(url));
    buttonText.textContent = url ? "Ganti gambar" : "Pilih gambar";
    if (url) {
      const image = document.createElement("img");
      image.src = imageUrl(url);
      image.alt = "";
      thumb.append(image);
      return;
    }
    const empty = node("span", "", "slrsld-upload-empty");
    empty.append(
      createIcon("image"),
      textNode("span", "slrsld-upload-empty-title", "Ketuk untuk memilih gambar"),
      textNode("span", "slrsld-upload-empty-text", "atau tarik gambar ke sini"),
    );
    thumb.append(empty);
  };
  showImage(initialUrl);

  const uploadFile = async (file) => {
    if (!file) {
      return;
    }
    const problem = imageFileProblem(file);
    if (problem) {
      setStatus(problem, "error");
      return;
    }
    wrap.classList.remove("is-missing");
    const localUrl = URL.createObjectURL(file);
    showImage(localUrl);
    wrap.classList.add("is-busy");
    setStatus("Mengunggah gambar...", "busy");
    try {
      const url = await onUploadImage(file);
      onUploaded(url);
      showImage(url);
      setStatus("Gambar berhasil diunggah.", "ok");
    } catch (uploadError) {
      showImage(initialUrl);
      setStatus(errorMessage(uploadError, "Gambar gagal diunggah."), "error");
    } finally {
      wrap.classList.remove("is-busy");
      URL.revokeObjectURL(localUrl);
    }
  };
  fileInput.addEventListener("change", () => uploadFile(fileInput.files?.[0] ?? null));
  wrap.addEventListener("dragover", (event) => {
    event.preventDefault();
    wrap.classList.add("is-dragging");
  });
  wrap.addEventListener("dragleave", () => wrap.classList.remove("is-dragging"));
  wrap.addEventListener("drop", (event) => {
    event.preventDefault();
    wrap.classList.remove("is-dragging");
    uploadFile(event.dataTransfer?.files?.[0] ?? null);
  });
  return {
    node: wrap,
    showImage: (url) => {
      wrap.classList.remove("is-missing");
      showImage(url);
    },
    markMissing: () => wrap.classList.add("is-missing"),
    focus: () => fileInput.focus(),
  };
}

function phoneFrame(banner) {
  const frame = node("div", "", `${SLIDER_PHONE_SCOPE_CLASS} ${SLIDER_COMPACT_CLASS} slrsld-frame`);
  // Sama dengan Beranda pembeli: desain bentuk memakai warna header showroom.
  const tone = normalizeHeaderColor(currentShowroom()?.header_color);
  if (tone) {
    frame.style.setProperty("--pb-slider-tone", tone);
  }
  frame.append(banner);
  return frame;
}

function imageFileProblem(file) {
  if (!file) {
    return "Pilih file gambar dulu.";
  }
  const name = String(file.name ?? "").toLowerCase();
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || ![".jpg", ".jpeg", ".png", ".webp"].some((ext) => name.endsWith(ext))) {
    return "Gambar harus JPG, PNG, atau WebP.";
  }
  if (Number(file.size ?? 0) > MAX_IMAGE_BYTES) {
    return "Ukuran gambar paling besar 5 MB.";
  }
  return "";
}

function nextSortOrder() {
  const orders = currentSliders().filter((slider) => !isArchived(slider)).map((slider) => Number(slider.sort_order) || 0);
  return orders.length ? Math.max(...orders) + 10 : 10;
}

function sortSliders(sliders) {
  return [...sliders].sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0) || Number(b.id) - Number(a.id));
}

function isArchived(slider) {
  return Boolean(slider?.is_archived || slider?.archived_at);
}

function designName(templateKey) {
  return DESIGNS.find((design) => design.value === templateKey)?.name ?? OLD_DESIGN_NAMES[templateKey] ?? "Gradasi";
}

function scheduleText(slider) {
  const start = formatDate(slider.start_at);
  const end = formatDate(slider.end_at);
  if (start && end) {
    return `${start} sampai ${end}`;
  }
  if (start) {
    return `Mulai ${start}`;
  }
  return end ? `Sampai ${end}` : "Selalu tayang";
}

function parseDate(value) {
  const text = String(value ?? "").trim();
  if (!text) {
    return null;
  }
  const date = new Date(text.includes("T") ? text : text.replace(" ", "T"));
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value) {
  const date = parseDate(value);
  return date
    ? new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(date)
    : "";
}

function toDateTimeLocal(value) {
  return value ? String(value).replace(" ", "T").slice(0, 16) : "";
}

function imageUrl(url) {
  const value = String(url ?? "").trim();
  if (!value) {
    return "";
  }
  return /^(https?:|data:|blob:)/.test(value) || value.startsWith("/") ? value : `/${value}`;
}

function errorMessage(error, fallback) {
  const errors = error?.errors ?? error?.response?.errors ?? null;
  const detail = errors && typeof errors === "object" ? Object.values(errors).flat().find((item) => typeof item === "string") : "";
  return String(detail || error?.message || fallback);
}

// Satu bagian form: nomor langkah, judul, keterangan singkat, lalu isiannya.
function step(number, titleText, text, ...children) {
  const wrap = node("section", "", "slrsld-step");
  const head = node("div", "", "slrsld-step-head");
  const copy = node("div", "", "slrsld-step-copy");
  copy.append(textNode("h3", "slrsld-step-title", titleText), textNode("p", "slrsld-step-text", text));
  head.append(textNode("span", "slrsld-step-num", String(number)), copy);
  wrap.append(head, ...children);
  return wrap;
}

function field(labelText, control, { need = "", hint = "" } = {}) {
  const wrap = node("div", "", "slrsld-field");
  const label = document.createElement("label");
  label.className = "slrsld-label";
  label.htmlFor = control.id;
  label.textContent = labelText;
  if (need) {
    label.append(textNode("span", "slrsld-label-need", ` (${need})`));
  }
  wrap.append(label, control);
  if (hint) {
    const hintNode = textNode("span", "slrsld-hint", hint);
    hintNode.id = `${control.id}_hint`;
    control.setAttribute("aria-describedby", hintNode.id);
    wrap.append(hintNode);
  }
  return wrap;
}

function input(id, value, placeholder) {
  const element = document.createElement("input");
  element.id = id;
  element.type = "text";
  element.className = "slrsld-input";
  element.value = value ?? "";
  element.placeholder = placeholder;
  return element;
}

function node(tagName, id, className) {
  const element = document.createElement(tagName);
  if (id) {
    element.id = id;
  }
  element.className = className;
  return element;
}

function textNode(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text ?? "";
  return element;
}
