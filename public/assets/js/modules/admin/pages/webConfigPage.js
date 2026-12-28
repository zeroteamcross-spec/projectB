import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { brandConfig } from "../../../theme/brandConfig.js";
import { getAsset } from "../../../theme/assetRegistry.js";
import { webConfigResource } from "../../../resources/webConfigResource.js";
import { tw } from "../../../theme/tailwindClasses.js";
import { AdminCard, AdminCardHead, AdminPage, AdminPageHeader, adminAction, adminMessage, adminPill } from "../components/adminUi.js";

export function AdminWebConfigPage() {
  let root = null;
  let context = null;
  let unsubscribe = null;
  const state = { saving: false, uploading: false, error: "", notice: "", draft: null };
  const rerender = () => render(root, context, state, actions);

  const actions = {
    /**
     * Unggah logo ("logo") atau favicon ("favicon"). Path hasilnya masuk ke
     * state.draft, lalu form & pratinjau digambar ulang dari draft itu; baru
     * tersimpan setelah Simpan Konfigurasi.
     */
    async upload(kind, file, currentDraft = null) {
      if (!file) return;
      const target = UPLOADS[kind];
      state.draft = currentDraft ?? state.draft;
      state.uploading = kind;
      state.error = "";
      state.notice = "";
      rerender();
      try {
        const asset = await webConfigResource[target.resource](file);
        const path = asset?.path ?? asset?.url ?? "";
        if (!path) throw new Error(`Upload ${target.noun} tidak mengembalikan path.`);
        state.draft = { ...(state.draft ?? {}), [target.key]: path };
        showToast(`${target.label} berhasil diupload. Tekan Simpan Konfigurasi untuk memakainya.`, { type: "success" });
      } catch (error) {
        state.error = error.message || `Gagal upload ${target.noun}.`;
        showToast(state.error, { type: "error" });
      } finally {
        state.uploading = false;
        rerender();
      }
    },
    async save(payload) {
      state.draft = payload;
      const message = validatePayload(payload);
      if (message) {
        state.error = message;
        showToast(message, { type: "warning" });
        rerender();
        return;
      }
      state.saving = true;
      state.error = "";
      state.notice = "";
      rerender();
      try {
        const result = await webConfigResource.update(payload);
        state.draft = null;
        state.error = "";
        state.notice = result.message || "Konfigurasi WEB berhasil disimpan.";
        safeToast(state.notice, { type: "success" });
        patchConfig(result.config, result.theme);
      } catch (error) {
        state.error = error.message || "Gagal menyimpan Konfigurasi WEB.";
        state.notice = "";
        safeToast(state.error, { type: "error" });
      } finally {
        state.saving = false;
        rerender();
      }
    },
  };

  return createPageLifecycle({
    bootstrap(nextContext) {
      context = nextContext;
      state.error = "";
      state.notice = "";
    },
    mount(nextContext) {
      context = nextContext;
      root = document.createElement("div");
      rerender();
      return root;
    },
    hydrate(nextContext) {
      context = nextContext;
      rerender();
    },
    bindEvents() {
      unsubscribe = appStore.subscribe(() => rerender());
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
    },
  });
}

function render(root, context, state, actions) {
  if (!root) return;
  const config = appStore.get("working.adminWebConfig.config.data", null)
    ?? appStore.get("snapshot.admin.webConfig.data", null)
    ?? {};
  const draft = { ...config, ...(state.draft ?? {}) };

  const page = AdminPage({ id: "awc_page_section", ds: "admin.webConfig" });
  page.append(hero());
  if (state.notice) page.append(adminMessage({ id: "awc_notice_section", text: state.notice, tone: "success" }));
  if (state.error) page.append(adminMessage({ id: "awc_error_section", text: state.error }));

  const grid = document.createElement("div");
  grid.className = "awc-grid";
  const preview = livePreview(config, draft);
  grid.append(formSection(draft, state, actions, preview.update), preview.card);
  page.append(grid);
  root.replaceChildren(page);
}

function hero() {
  return AdminPageHeader({
    id: "awc_hero_section",
    title: "Konfigurasi WEB",
  });
}

/**
 * Pratinjau langsung: tab browser, header, dan tombol WhatsApp ikut berubah
 * saat admin mengetik, sebelum disimpan. Label "Belum disimpan" muncul bila
 * isian berbeda dari konfigurasi yang tersimpan.
 */
function livePreview(saved, draft) {
  const card = AdminCard({ id: "awc_preview_section", className: "awc-preview" });
  const unsaved = adminPill("Belum disimpan", "warning");
  unsaved.id = "awc_preview_unsaved_badge";
  card.append(AdminCardHead({ title: "Pratinjau", icon: "eye", tools: [unsaved] }));
  const body = document.createElement("div");
  body.className = "adu-card-body awc-preview-body";

  const tabIcon = document.createElement("span");
  tabIcon.className = "awc-tab-icon";
  const tabName = textNode("span", "awc-tab-name", "");
  const tab = document.createElement("div");
  tab.className = "awc-tab";
  tab.append(tabIcon, tabName, createIcon("circleXmark"));
  const tabBar = document.createElement("div");
  tabBar.className = "awc-tabbar";
  tabBar.append(tab);

  const headIcon = document.createElement("div");
  headIcon.className = "awc-icon is-small";
  const headName = textNode("p", "awc-preview-name", "");
  const headTagline = textNode("p", "awc-preview-tagline", "");
  const copy = document.createElement("div");
  copy.className = "awc-preview-copy";
  copy.append(headName, headTagline);
  const brand = document.createElement("div");
  brand.className = "awc-preview-brand";
  brand.append(headIcon, copy);

  const waNumber = textNode("span", "", "");
  const whatsapp = document.createElement("p");
  whatsapp.className = "awc-preview-line";
  whatsapp.append(createIcon("whatsapp"), waNumber);

  // Link carlynk.id/ saat dibagikan ke WhatsApp (menu Meta). Tanpa gambar
  // meta, WhatsApp tidak menampilkan gambar (logonya SVG).
  const shareImage = document.createElement("div");
  shareImage.className = "awc-wa-image";
  const shareTitle = textNode("p", "awc-wa-title", "");
  const shareDescription = textNode("p", "awc-wa-desc", "");
  const shareCopy = document.createElement("div");
  shareCopy.className = "awc-wa-copy";
  shareCopy.append(shareTitle, shareDescription, textNode("p", "awc-wa-domain", "carlynk.id"));
  const shareCard = document.createElement("div");
  shareCard.className = "awc-wa-card";
  shareCard.append(shareImage, shareCopy);
  const shareBubble = document.createElement("div");
  shareBubble.id = "awc_preview_whatsapp";
  shareBubble.className = "awc-wa";
  shareBubble.append(shareCard, textNode("p", "awc-wa-link", "https://carlynk.id/"));

  body.append(
    previewBlock("Tab browser", tabBar),
    previewBlock("Header", brand),
    previewBlock("Tombol WhatsApp", whatsapp),
    previewBlock("Link carlynk.id/ di WhatsApp", shareBubble),
  );
  card.append(body);

  let shownLogo = null;
  let shownFavicon = null;
  let shownShareImage = null;
  const savedValues = {
    meta_title: String(saved.meta_title ?? "").trim(),
    meta_description: String(saved.meta_description ?? "").trim(),
    meta_image_url: String(saved.meta_image_url ?? "").trim(),
    icon_url: String(saved.icon_url ?? "").trim(),
    favicon_url: String(saved.favicon_url ?? "").trim(),
    app_name: String(saved.app_name ?? brandConfig.appName ?? "").trim(),
    tagline: String(saved.tagline ?? brandConfig.appTagline ?? "").trim(),
    whatsapp_number: String(saved.whatsapp_number ?? brandConfig.contact?.whatsapp ?? "").trim(),
  };
  const update = (values) => {
    const name = values.app_name || "Nama aplikasi";
    tabName.textContent = name;
    headName.textContent = name;
    headTagline.textContent = values.tagline || "Tagline";
    waNumber.textContent = values.whatsapp_number || "-";
    // Tab browser memakai favicon (kosong = logo), header memakai logo.
    const favicon = values.favicon_url || values.icon_url;
    if (shownFavicon !== favicon) {
      shownFavicon = favicon;
      renderIconPreview(tabIcon, favicon);
    }
    if (shownLogo !== values.icon_url) {
      shownLogo = values.icon_url;
      renderIconPreview(headIcon, values.icon_url);
    }
    // Isian Meta kosong = Nama Web dan Tagline, sama dengan server.
    shareTitle.textContent = values.meta_title || name;
    shareDescription.textContent = values.meta_description || values.tagline || "";
    if (shownShareImage !== values.meta_image_url) {
      shownShareImage = values.meta_image_url;
      renderShareImagePreview(shareImage, values.meta_image_url, { placeholder: false });
    }
    unsaved.hidden = Object.keys(savedValues).every((key) => savedValues[key] === String(values[key] ?? "").trim());
  };
  update({
    meta_title: String(draft.meta_title ?? "").trim(),
    meta_description: String(draft.meta_description ?? "").trim(),
    meta_image_url: String(draft.meta_image_url ?? "").trim(),
    icon_url: String(draft.icon_url ?? "").trim(),
    favicon_url: String(draft.favicon_url ?? "").trim(),
    app_name: String(draft.app_name ?? brandConfig.appName ?? "").trim(),
    tagline: String(draft.tagline ?? brandConfig.appTagline ?? "").trim(),
    whatsapp_number: String(draft.whatsapp_number ?? brandConfig.contact?.whatsapp ?? "").trim(),
  });
  return { card, update };
}

function previewBlock(label, content) {
  const block = document.createElement("div");
  block.className = "awc-preview-block";
  block.append(textNode("p", "awc-preview-label", label), content);
  return block;
}

function formSection(config, state, actions, onPreview = null) {
  const card = AdminCard({ id: "awc_form_section", tag: "form" });
  const form = card;
  form.noValidate = true;
  card.append(AdminCardHead({ title: "Identitas aplikasi", subtitle: "Dipakai di tab browser, header, dan tombol WhatsApp.", icon: "settings" }));
  const iconUrl = input("awc_icon_url", "icon_url", config.icon_url ?? "", "Path logo aplikasi");
  const faviconUrl = input("awc_favicon_url", "favicon_url", config.favicon_url ?? "", "Kosong = memakai logo");
  const appName = input("awc_app_name", "app_name", config.app_name ?? brandConfig.appName, "Nama Web / Aplikasi");
  const tagline = input("awc_tagline", "tagline", config.tagline ?? brandConfig.appTagline, "Tagline");
  const whatsapp = input("awc_whatsapp", "whatsapp_number", config.whatsapp_number ?? brandConfig.contact.whatsapp, "6281234567890");
  const uploads = document.createElement("div");
  uploads.className = "awc-uploads";
  const logoDrop = uploadDropzone({
    kind: "logo",
    url: iconUrl.value,
    uploading: state.uploading,
    onFile: (nextFile) => actions.upload("logo", nextFile, collectPayload()),
  });
  const faviconDrop = uploadDropzone({
    kind: "favicon",
    url: faviconUrl.value,
    uploading: state.uploading,
    onFile: (nextFile) => actions.upload("favicon", nextFile, collectPayload()),
  });
  uploads.append(logoDrop, faviconDrop);
  // Path yang diketik langsung ikut tampil di kotak upload-nya.
  [[iconUrl, logoDrop], [faviconUrl, faviconDrop]].forEach(([control, drop]) => {
    control.addEventListener("change", () => renderIconPreview(drop.querySelector(".awc-icon"), control.value.trim()));
  });

  // Meta halaman utama: judul, deskripsi, dan gambar saat carlynk.id/
  // dibagikan. Kosong = Nama Web, Tagline, dan logo seperti sebelumnya.
  const metaTitle = input("awc_meta_title", "meta_title", config.meta_title ?? "", "Kosong = memakai Nama Web / Aplikasi");
  metaTitle.maxLength = META_TITLE_MAX;
  const metaDescription = textarea("awc_meta_description", "meta_description", config.meta_description ?? "", "Kosong = memakai Tagline");
  metaDescription.maxLength = META_DESCRIPTION_MAX;
  const metaImageUrl = input("awc_meta_image_url", "meta_image_url", config.meta_image_url ?? "", "Kosong = tanpa gambar meta");
  const metaDrop = uploadDropzone({
    kind: "meta",
    url: metaImageUrl.value,
    uploading: state.uploading,
    onFile: (nextFile) => actions.upload("meta", nextFile, collectPayload()),
  });
  metaImageUrl.addEventListener("change", () => renderShareImagePreview(metaDrop.querySelector(".awc-share-thumb"), metaImageUrl.value.trim()));
  const metaFields = document.createElement("div");
  metaFields.className = "adu-form-grid";
  metaFields.append(
    withCounter(labelWrap("Judul meta", metaTitle), metaTitle, META_TITLE_MAX),
    withCounter(labelWrap("Deskripsi meta", metaDescription), metaDescription, META_DESCRIPTION_MAX),
    labelWrap("Path gambar meta", metaImageUrl),
  );
  const meta = document.createElement("section");
  meta.id = "awc_meta_section";
  meta.className = "awc-meta";
  const metaHead = document.createElement("div");
  metaHead.className = "awc-meta-head";
  metaHead.append(
    textNode("p", "awc-meta-title", "Meta halaman utama"),
    textNode("p", "awc-meta-note", "Tampil saat link carlynk.id/ dibagikan ke WhatsApp. Halaman lain tidak ikut berubah."),
  );
  meta.append(metaHead, metaDrop, metaFields);

  const fields = document.createElement("div");
  fields.className = "adu-form-grid is-2";
  const taglineField = labelWrap("Tagline", tagline);
  taglineField.classList.add("is-full");
  fields.append(
    labelWrap("Nama Web / Aplikasi", appName),
    labelWrap("Nomor WhatsApp Aplikasi", whatsapp),
    taglineField,
    labelWrap("Path logo", iconUrl),
    labelWrap("Path favicon", faviconUrl),
  );
  // Isian disimpan di state.draft supaya tidak hilang saat halaman digambar
  // ulang, dan pratinjau ikut berubah selagi mengetik.
  [iconUrl, faviconUrl, appName, tagline, whatsapp, metaTitle, metaDescription, metaImageUrl].forEach((control) => {
    control.addEventListener("input", () => {
      const values = collectPayload();
      state.draft = values;
      onPreview?.(values);
    });
  });

  const body = document.createElement("div");
  body.className = "adu-card-body";
  body.append(uploads, fields, meta, actionRow(state));
  card.append(body);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    actions.save(collectPayload());
  });

  function collectPayload() {
    return {
      icon_url: iconUrl.value.trim(),
      favicon_url: faviconUrl.value.trim(),
      app_name: appName.value.trim(),
      tagline: tagline.value.trim(),
      whatsapp_number: whatsapp.value.trim(),
      meta_title: metaTitle.value.trim(),
      meta_description: metaDescription.value.trim(),
      meta_image_url: metaImageUrl.value.trim(),
    };
  }

  return form;
}

function actionRow(state) {
  const row = document.createElement("div");
  row.className = "adu-form-actions";
  const submit = adminAction({
    id: "awc_save_button",
    label: state.saving ? "Menyimpan..." : "Simpan Konfigurasi",
    icon: "circleCheck",
    variant: "ya",
    disabled: state.saving || state.uploading,
  });
  submit.type = "submit";
  row.append(submit);
  return row;
}

function patchConfig(config, theme) {
  try {
    if (config) {
      appStore.patchState("working.adminWebConfig.config", { data: config, hydratedAt: Date.now() }, "admin-web-config:save");
      syncDocumentIdentity(config);
    }
  } catch (error) {
    console.error("Web config local sync failed.", error);
  }
}

function syncDocumentIdentity(config) {
  const appName = String(config?.app_name ?? "").trim();
  const tagline = String(config?.tagline ?? "").trim();
  // Tab browser: favicon, kalau belum ada pakai logo (sama dengan index.php).
  const iconUrl = normalizeAssetUrl(config?.favicon_url || config?.icon_url || "");

  if (appName) {
    document.title = appName;
    upsertMeta("name", "application-name", appName);
    upsertMeta("name", "apple-mobile-web-app-title", appName);
    upsertMeta("property", "og:title", appName);
    upsertMeta("name", "twitter:title", appName);
  }

  if (tagline) {
    upsertMeta("name", "description", tagline);
    upsertMeta("property", "og:description", tagline);
    upsertMeta("name", "twitter:description", tagline);
  }

  if (iconUrl) {
    upsertLink("icon", iconUrl);
    upsertLink("shortcut icon", iconUrl);
    upsertLink("apple-touch-icon", iconUrl);
  }
}

function upsertMeta(attribute, key, content) {
  const selector = `meta[${attribute}="${cssAttrEscape(key)}"]`;
  let node = document.head.querySelector(selector);
  if (!node) {
    node = document.createElement("meta");
    node.setAttribute(attribute, key);
    document.head.append(node);
  }
  node.setAttribute("content", content);
}

function upsertLink(rel, href) {
  const selector = `link[rel="${cssAttrEscape(rel)}"]`;
  let node = document.head.querySelector(selector);
  if (!node) {
    node = document.createElement("link");
    node.rel = rel;
    document.head.append(node);
  }
  node.href = href;
}

function cssAttrEscape(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function validatePayload(payload) {
  if (!payload.app_name) return "Nama Web / Aplikasi wajib diisi.";
  if (!payload.tagline) return "Tagline wajib diisi.";
  if (!payload.whatsapp_number) return "Nomor Whatsapp Aplikasi wajib diisi.";
  if (!/^[0-9+()\-\s]{8,25}$/.test(payload.whatsapp_number)) return "Nomor Whatsapp Aplikasi tidak valid.";
  if ((payload.meta_title ?? "").length > META_TITLE_MAX) return `Judul meta maksimal ${META_TITLE_MAX} karakter.`;
  if ((payload.meta_description ?? "").length > META_DESCRIPTION_MAX) return `Deskripsi meta maksimal ${META_DESCRIPTION_MAX} karakter.`;
  if (/\.svg(?:[?#].*)?$/i.test(payload.meta_image_url ?? "")) return "Gambar meta harus berupa JPG, PNG, atau WebP (bukan SVG).";
  return "";
}

function renderIconPreview(preview, url) {
  preview.replaceChildren();
  if (url) {
    const image = document.createElement("img");
    image.src = normalizeAssetUrl(url);
    image.alt = "Icon aplikasi";
    image.addEventListener("error", () => {
      preview.replaceChildren(createIcon("brandMark"));
    }, { once: true });
    preview.append(image);
    return;
  }
  preview.append(createIcon("brandMark"));
}

const UPLOADS = {
  logo: {
    key: "icon_url",
    resource: "uploadIcon",
    label: "Logo",
    noun: "logo",
    idPrefix: "awc_icon",
    title: "Upload Logo",
    text: "Tampil di header dan saat link dibagikan. SVG, PNG, JPG, atau WebP, maksimal 2 MB.",
  },
  favicon: {
    key: "favicon_url",
    resource: "uploadFavicon",
    label: "Favicon",
    noun: "favicon",
    idPrefix: "awc_favicon",
    title: "Upload Favicon",
    text: "Ikon kecil di tab browser. Dipotong persegi otomatis. SVG, PNG, JPG, atau WebP, maksimal 2 MB.",
  },
  meta: {
    key: "meta_image_url",
    resource: "uploadShareImage",
    label: "Gambar meta",
    noun: "gambar meta",
    idPrefix: "awc_meta_image",
    title: "Upload Gambar Meta",
    text: "Bagian tengahnya dipotong otomatis ke 1200 x 630 px. PNG, JPG, atau WebP, minimal 600 x 315 px, maksimal 5 MB.",
    accept: "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp",
  },
};

// Sama dengan HomeShareMetadata di server.
const META_TITLE_MAX = 100;
const META_DESCRIPTION_MAX = 300;

function uploadDropzone({ kind, url, uploading, onFile }) {
  const target = UPLOADS[kind];
  const section = document.createElement("section");
  section.id = `${target.idPrefix}_dropzone_section`;
  section.className = `awc-drop is-${kind}`;

  const preview = document.createElement("div");
  if (kind === "meta") {
    preview.className = "awc-share-thumb";
    renderShareImagePreview(preview, url);
  } else {
    preview.className = kind === "favicon" ? "awc-icon is-favicon" : "awc-icon";
    renderIconPreview(preview, url);
  }
  const input = document.createElement("input");
  input.type = "file";
  input.accept = target.accept ?? "image/jpeg,image/png,image/webp,image/svg+xml,.jpg,.jpeg,.png,.webp,.svg";
  input.className = "sr-only";
  input.id = `${target.idPrefix}_file_input`;
  input.addEventListener("change", () => onFile?.(input.files?.[0] ?? null));

  const body = document.createElement("div");
  body.className = "awc-drop-copy";
  const busy = uploading === kind;
  const title = textNode("p", "awc-drop-title", busy ? `Mengupload ${target.noun}...` : target.title);
  const desc = textNode("p", "awc-drop-text", target.text);
  const actions = document.createElement("div");
  actions.className = "awc-drop-actions";
  const choose = adminAction({ id: `${target.idPrefix}_choose_button`, label: busy ? "Memproses..." : "Pilih File", icon: "upload", variant: "netral", disabled: Boolean(uploading), onClick: () => input.click() });
  choose.type = "button";
  actions.append(choose, input);
  body.append(title, desc, actions);
  section.append(preview, body);

  section.addEventListener("dragover", (event) => {
    event.preventDefault();
    section.classList.add("is-drag");
  });
  section.addEventListener("dragleave", () => section.classList.remove("is-drag"));
  section.addEventListener("drop", (event) => {
    event.preventDefault();
    section.classList.remove("is-drag");
    const file = event.dataTransfer?.files?.[0] ?? null;
    if (file) onFile?.(file);
  });

  return section;
}

function input(id, name, value, placeholder) {
  const node = document.createElement("input");
  node.id = id;
  node.name = name;
  node.value = value ?? "";
  node.placeholder = placeholder;
  node.className = `${tw.form.control} adu-control`;
  return node;
}

function textarea(id, name, value, placeholder) {
  const node = document.createElement("textarea");
  node.id = id;
  node.name = name;
  node.value = value ?? "";
  node.placeholder = placeholder;
  node.rows = 3;
  node.className = `${tw.form.control} adu-control awc-textarea`;
  return node;
}

/** Penghitung karakter di bawah isian ("12/100"). */
function withCounter(field, control, max) {
  const counter = textNode("p", "adu-field-hint awc-counter", "");
  const refresh = () => {
    counter.textContent = `${control.value.length}/${max}`;
  };
  control.addEventListener("input", refresh);
  refresh();
  field.append(counter);
  return field;
}

/**
 * Gambar meta: tampil penuh dalam bentuk 1200 x 630. Tanpa gambar, kotak
 * unggah menampilkan ikon gambar; pratinjau WhatsApp menyembunyikannya.
 */
function renderShareImagePreview(preview, url, { placeholder = true } = {}) {
  if (!preview) return;
  preview.replaceChildren();
  const src = normalizeAssetUrl(url);
  preview.hidden = !src && !placeholder;
  if (!src) {
    if (placeholder) preview.append(createIcon("image"));
    return;
  }
  const image = document.createElement("img");
  image.src = src;
  image.alt = "Gambar meta";
  image.addEventListener("error", () => {
    preview.replaceChildren();
    if (placeholder) preview.append(createIcon("image"));
    else preview.hidden = true;
  }, { once: true });
  preview.append(image);
}

function labelWrap(label, control) {
  const wrap = document.createElement("label");
  wrap.className = "adu-field";
  wrap.append(document.createTextNode(label), control);
  return wrap;
}

function safeToast(message, options = {}) {
  try {
    showToast(message, options);
  } catch (error) {
    console.error("Toast failed.", error);
  }
}

function normalizeAssetUrl(url) {
  const value = String(url ?? "").trim();
  if (!value) return "";
  if (/^(https?:|data:|blob:)/.test(value) || value.startsWith("/")) return value;
  return getAsset(value, "");
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
