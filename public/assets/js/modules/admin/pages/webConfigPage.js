import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { brandConfig } from "../../../theme/brandConfig.js";
import { getAsset } from "../../../theme/assetRegistry.js";
import { webConfigResource } from "../../../resources/webConfigResource.js";
import { tw } from "../../../theme/tailwindClasses.js";
import { AdminCard, AdminCardHead, AdminPage, AdminPageHeader, adminAction, adminMessage } from "../components/adminUi.js";

export function AdminWebConfigPage() {
  let root = null;
  let context = null;
  let unsubscribe = null;
  const state = { saving: false, uploading: false, error: "", notice: "", draft: null };
  const rerender = () => render(root, context, state, actions);

  const actions = {
    async uploadIcon(file, iconUrlInput, preview, currentDraft = null) {
      if (!file) return;
      state.draft = currentDraft ?? state.draft;
      state.uploading = true;
      state.error = "";
      state.notice = "";
      rerender();
      try {
        const asset = await webConfigResource.uploadIcon(file);
        const path = asset?.path ?? asset?.url ?? "";
        if (!path) throw new Error("Upload icon tidak mengembalikan path.");
        state.draft = { ...(state.draft ?? {}), icon_url: path };
        iconUrlInput.value = path;
        renderIconPreview(preview, path);
        showToast("Icon aplikasi berhasil diupload.", { type: "success" });
      } catch (error) {
        state.error = error.message || "Gagal upload icon aplikasi.";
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
  grid.append(formSection(draft, state, actions), currentPreview(draft));
  page.append(grid);
  root.replaceChildren(page);
}

function hero() {
  return AdminPageHeader({
    id: "awc_hero_section",
    title: "Konfigurasi WEB",
    subtitle: "Atur icon, nama, tagline, dan nomor WhatsApp aplikasi.",
  });
}

function currentPreview(config) {
  const card = AdminCard({ id: "awc_preview_section", className: "awc-preview" });
  card.append(AdminCardHead({ title: "Tampilan saat ini", icon: "eye" }));
  const body = document.createElement("div");
  body.className = "adu-card-body awc-preview-body";
  const icon = document.createElement("div");
  icon.className = "awc-icon is-small";
  renderIconPreview(icon, config.icon_url ?? "");
  const copy = document.createElement("div");
  copy.className = "awc-preview-copy";
  copy.append(
    textNode("p", "awc-preview-name", brandConfig.appName),
    textNode("p", "awc-preview-tagline", brandConfig.appTagline),
  );
  const brand = document.createElement("div");
  brand.className = "awc-preview-brand";
  brand.append(icon, copy);
  const whatsapp = document.createElement("p");
  whatsapp.className = "awc-preview-line";
  whatsapp.append(createIcon("whatsapp"), document.createTextNode(brandConfig.contact?.whatsapp || "-"));
  body.append(brand, whatsapp);
  card.append(body);
  return card;
}

function formSection(config, state, actions) {
  const card = AdminCard({ id: "awc_form_section", tag: "form" });
  const form = card;
  form.noValidate = true;
  card.append(AdminCardHead({ title: "Identitas aplikasi", subtitle: "Dipakai di tab browser, header, dan tombol WhatsApp.", icon: "settings" }));
  const iconUrl = input("awc_icon_url", "icon_url", config.icon_url ?? "", "Path icon aplikasi");
  const appName = input("awc_app_name", "app_name", config.app_name ?? brandConfig.appName, "Nama Web / Aplikasi");
  const tagline = input("awc_tagline", "tagline", config.tagline ?? brandConfig.appTagline, "Tagline");
  const whatsapp = input("awc_whatsapp", "whatsapp_number", config.whatsapp_number ?? brandConfig.contact.whatsapp, "6281234567890");
  const preview = document.createElement("section");
  preview.className = "awc-icon";
  renderIconPreview(preview, iconUrl.value);
  const file = document.createElement("input");
  file.type = "file";
  file.accept = "image/jpeg,image/png,image/webp,image/svg+xml,.jpg,.jpeg,.png,.webp,.svg";
  file.className = "sr-only";
  file.addEventListener("change", () => actions.uploadIcon(file.files?.[0] ?? null, iconUrl, preview));
  const iconRow = uploadDropzone({
    input: file,
    preview,
    uploading: state.uploading,
    onFile: (nextFile) => actions.uploadIcon(nextFile, iconUrl, preview, collectPayload()),
  });

  const fields = document.createElement("div");
  fields.className = "adu-form-grid is-2";
  const iconField = labelWrap("Icon URL", iconUrl);
  iconField.classList.add("is-full");
  fields.append(
    labelWrap("Nama Web / Aplikasi", appName),
    labelWrap("Tagline", tagline),
    iconField,
    labelWrap("Nomor WhatsApp Aplikasi", whatsapp),
  );

  const body = document.createElement("div");
  body.className = "adu-card-body";
  body.append(iconRow, fields, actionRow(state));
  card.append(body);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    actions.save(collectPayload());
  });

  function collectPayload() {
    return {
      icon_url: iconUrl.value.trim(),
      app_name: appName.value.trim(),
      tagline: tagline.value.trim(),
      whatsapp_number: whatsapp.value.trim(),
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
  const iconUrl = normalizeAssetUrl(config?.icon_url ?? "");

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

function uploadDropzone({ input, preview, uploading, onFile }) {
  const section = document.createElement("section");
  section.id = "awc_icon_dropzone_section";
  section.className = "awc-drop";

  const body = document.createElement("div");
  body.className = "awc-drop-copy";
  const title = textNode("p", "awc-drop-title", uploading ? "Mengupload icon..." : "Upload Icon Web / Aplikasi");
  const desc = textNode("p", "awc-drop-text", "Tarik file ke area ini atau pilih file SVG, PNG, JPG, atau WebP. Maksimal 2 MB, minimal 64x64 px untuk raster.");
  const actions = document.createElement("div");
  actions.className = "awc-drop-actions";
  const choose = adminAction({ id: "awc_icon_choose_button", label: uploading ? "Memproses..." : "Pilih File", icon: "upload", variant: "netral", disabled: Boolean(uploading), onClick: () => input.click() });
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
