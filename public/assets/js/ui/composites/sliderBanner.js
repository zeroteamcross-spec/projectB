import { Button } from "../primitives/button.js";
import { createIcon } from "../../theme/iconRegistry.js";
import { navigateTo } from "../../core/router.js";
import { isBuyerPreviewFrame, showBuyerPreviewNotice } from "../../core/buyerPreviewFrame.js";
import { desktopRules, mobileRules, scopeSelectors } from "../../layout/mobileFrame.js";
import { sliderImageUrl } from "../primitives/carPhotoUrl.js";

const TEMPLATE_LABELS = {
  elegant_gradient: "Elegant Gradient Hero",
  glassmorphism: "Glassmorphism Banner",
  minimal_product: "Minimal Product Highlight",
  full_image: "Full Image Banner",
};

/**
 * Desain bentuk: desain utamanya HTML/CSS (warna showroom, bentuk, garis
 * aksen, tulisan); gambar slider hanya pemanis yang mengisi satu ruang
 * berbentuk (segitiga, lingkaran, potongan miring, jendela lengkung,
 * gelombang). Dipakai slider showroom (seller/pages/slidersPage.js).
 * Ukuran tulisan dan bentuk mengikuti ukuran slider (satuan cqw/cqh), jadi
 * rapi di HP, kolom laptop, maupun gambar kecil pilihan desain.
 */
export const SLIDER_SHAPE_TEMPLATES = ["shape_triangle", "shape_circle", "shape_slant", "shape_arch", "shape_wave"];

let styleInjected = false;

export function SliderBanner({
  sliders = [],
  fallback = null,
  idPrefix = "sld",
  context = "public",
  onNavigate = null,
  resolveCtaUrl = null,
  // Lebar versi kecil gambar banner (SLIDER_IMAGE_PHONE di kolom HP pembeli);
  // kosong = gambar unggahan apa adanya.
  imageWidth = null,
} = {}) {
  const items = normalizeSliders(sliders).map((item) => (imageWidth && item.image_url
    ? { ...item, image_url: sliderImageUrl(normalizeImageUrl(item.image_url), imageWidth) }
    : item));

  if (!items.length) {
    return typeof fallback === "function" ? fallback() : fallback;
  }

  injectSliderStyles();
  const slider = items[0];
  const templateKey = templateKeyFor(slider);
  const usesSidePeek = ["public", "buyer"].includes(context) && items.length > 1;
  const sliderId = `${idPrefix}_slider_banner`;
  const section = document.createElement("section");
  section.id = sliderId;
  section.className = [
    "pb-slider-banner",
    usesSidePeek ? "pb-slider-side-peek" : "",
    usesSidePeek ? "pb-slider-layout-pending" : "",
    `pb-slider-${templateKey}`,
    `pb-slider-anim-${animationKeyFor(slider)}`,
    context === "buyer" ? "pb-slider-context-buyer" : "pb-slider-context-public",
  ].join(" ");
  section.dataset.ds = `${context}.slider.banner`;
  section.dataset.template = templateKey;

  const track = document.createElement("section");
  track.className = "pb-slider-track";
  const renderedItems = usesSidePeek
    ? [items[items.length - 1], ...items, items[0]]
    : items;
  const slideNodes = renderedItems.map((item, renderedIndex) => {
    const slide = document.createElement("section");
    slide.className = "pb-slider-item";
    slide.dataset.sliderItemIndex = String(usesSidePeek ? wrapIndex(renderedIndex - 1, items.length) : renderedIndex);
    slide.append(slideTemplate(item, {
      idPrefix,
      onNavigate,
      resolveCtaUrl,
      count: items.length,
    }));
    return slide;
  });
  track.append(...slideNodes);

  const dotsWrap = carouselDots(items.length, 0);
  let activeIndex = 0;
  let renderedIndex = usesSidePeek ? 1 : 0;
  let timerId = null;
  let resizeTimerId = null;
  const handleResize = () => {
    window.clearTimeout(resizeTimerId);
    resizeTimerId = window.setTimeout(() => applyTrackPosition(0, false), 80);
  };

  const applyTrackPosition = (dragOffset = 0, animated = true) => {
    const activeSlide = slideNodes[renderedIndex];
    if (!activeSlide) return;
    const sidePeekOffset = usesSidePeek
      ? (section.clientWidth - activeSlide.offsetWidth) / 2
      : 0;
    track.style.transition = animated ? "" : "none";
    track.style.transform = `translate3d(${dragOffset + sidePeekOffset - activeSlide.offsetLeft}px,0,0)`;
  };

  const renderActiveSlide = (nextIndex, direction = "initial", animated = true, targetRenderedIndex = null) => {
    activeIndex = wrapIndex(nextIndex, items.length);
    renderedIndex = targetRenderedIndex ?? (usesSidePeek ? activeIndex + 1 : activeIndex);
    const activeSlider = items[activeIndex];
    const activeTemplateKey = templateKeyFor(activeSlider);
    const directionClass = direction === "prev"
      ? "pb-slider-direction-prev"
      : direction === "next"
        ? "pb-slider-direction-next"
        : direction === "initial"
          ? "pb-slider-initial-static"
          : "";
    section.dataset.template = activeTemplateKey;
    section.className = [
      "pb-slider-banner",
      usesSidePeek ? "pb-slider-side-peek" : "",
      usesSidePeek && section.classList.contains("pb-slider-layout-pending") ? "pb-slider-layout-pending" : "",
      `pb-slider-${activeTemplateKey}`,
      `pb-slider-anim-${animationKeyFor(activeSlider)}`,
      directionClass,
      context === "buyer" ? "pb-slider-context-buyer" : "pb-slider-context-public",
    ].filter(Boolean).join(" ");
    slideNodes.forEach((slide, index) => {
      const isActive = index === renderedIndex;
      const isBeforeActive = usesSidePeek && index === renderedIndex - 1;
      const isAfterActive = usesSidePeek && index === renderedIndex + 1;
      slide.classList.toggle("pb-slider-item-active", isActive);
      slide.classList.toggle("pb-slider-item-before-active", isBeforeActive);
      slide.classList.toggle("pb-slider-item-after-active", isAfterActive);
      slide.setAttribute("aria-hidden", isActive ? "false" : "true");
    });
    applyTrackPosition(0, animated);
    syncCarouselDots(dotsWrap, activeIndex);
  };

  const snapInfiniteEdge = () => {
    if (!usesSidePeek) return;
    if (renderedIndex === 0) {
      renderActiveSlide(items.length - 1, "initial", false, items.length);
      return;
    }
    if (renderedIndex === items.length + 1) {
      renderActiveSlide(0, "initial", false, 1);
    }
  };

  const next = () => {
    const nextRenderedIndex = usesSidePeek ? renderedIndex + 1 : activeIndex + 1;
    renderActiveSlide(activeIndex + 1, "next", true, nextRenderedIndex);
  };
  const previous = () => {
    const nextRenderedIndex = usesSidePeek ? renderedIndex - 1 : activeIndex - 1;
    renderActiveSlide(activeIndex - 1, "prev", true, nextRenderedIndex);
  };
  const goNextFromInteraction = () => {
    next();
    scheduleNext();
  };
  const goPreviousFromInteraction = () => {
    previous();
    scheduleNext();
  };
  const scheduleNext = () => {
    clearTimer();
    if (items.length <= 1) return;
    timerId = window.setTimeout(() => {
      next();
      scheduleNext();
    }, 5200);
  };
  const clearTimer = () => {
    if (!timerId) return;
    window.clearTimeout(timerId);
    timerId = null;
  };

  dotsWrap.addEventListener("click", (event) => {
    const button = event.target?.closest?.("[data-slider-index]");
    if (!button) return;
    const nextIndex = Number(button.dataset.sliderIndex);
    renderActiveSlide(nextIndex, nextIndex < activeIndex ? "prev" : "next", true, usesSidePeek ? nextIndex + 1 : nextIndex);
    scheduleNext();
  });

  bindSliderDrag(section, track, {
    enabled: items.length > 1,
    slideCount: items.length,
    getActiveIndex: () => activeIndex,
    onDrag: (offset) => applyTrackPosition(offset, false),
    onSnapBack: () => applyTrackPosition(0, true),
    onNext: goNextFromInteraction,
    onPrevious: goPreviousFromInteraction,
  });

  // Lebar slider bisa berubah tanpa jendela ikut berubah (mis. dipindah ke
  // tata letak lain yang lebih lebar); posisi slide aktif dihitung ulang.
  const sizeObserver = usesSidePeek && typeof ResizeObserver === "function"
    ? new ResizeObserver(handleResize)
    : null;
  sizeObserver?.observe(section);
  section.dispose = () => {
    clearTimer();
    window.clearTimeout(resizeTimerId);
    window.removeEventListener("resize", handleResize);
    sizeObserver?.disconnect();
  };
  section.addEventListener("pb-slider:pause", clearTimer);
  section.addEventListener("pb-slider:resume", scheduleNext);
  window.addEventListener("resize", handleResize);
  track.addEventListener("transitionend", (event) => {
    if (event.target !== track || event.propertyName !== "transform") return;
    snapInfiniteEdge();
  });
  section.append(track, dotsWrap);
  renderActiveSlide(0, "initial", false);
  if (usesSidePeek) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        applyTrackPosition(0, false);
        section.classList.remove("pb-slider-layout-pending");
      });
    });
  }
  scheduleNext();

  return section;
}

export function sliderTemplateOptions() {
  return Object.entries(TEMPLATE_LABELS).map(([value, label]) => ({ value, label }));
}

export function sliderPositionOptions() {
  return [
    { value: "landing_hero", label: "Landing Hero" },
    { value: "buyer_home", label: "Buyer Home" },
    { value: "public_home", label: "Public Home" },
  ];
}

export function sliderAnimationOptions() {
  return [
    { value: "fade", label: "Fade" },
    { value: "slide", label: "Slide" },
    { value: "zoom", label: "Zoom" },
    { value: "rise", label: "Rise" },
    { value: "none", label: "None" },
  ];
}

function elegantGradientTemplate(slider, { idPrefix, onNavigate, resolveCtaUrl, count }) {
  const wrap = document.createElement("section");
  wrap.className = "pb-slider-inner pb-slider-gradient-inner";

  const copy = document.createElement("section");
  copy.className = "pb-slider-copy";
  copy.append(
    pill("Promo utama", "sparkles"),
    textNode("h1", "pb-slider-title", slider.title || "Promo pilihan"),
    textNode("p", "pb-slider-description", slider.description || slider.body_text || "Konten promo terbaru tersedia untuk katalog pilihan."),
    ctaButton(slider, { idPrefix, onNavigate, resolveCtaUrl }),
  );

  const media = imagePanel(slider, "pb-slider-image-panel");
  wrap.append(copy, media);
  return wrap;
}

function glassmorphismTemplate(slider, { idPrefix, onNavigate, resolveCtaUrl, count }) {
  const wrap = document.createElement("section");
  wrap.className = "pb-slider-inner pb-slider-glass-inner";

  const media = imagePanel(slider, "pb-slider-image-panel pb-slider-floating-media");
  const card = document.createElement("section");
  card.className = "pb-slider-glass-card";
  card.append(
    pill("Buyer banner", "crown"),
    textNode("h1", "pb-slider-title", slider.title || "Rekomendasi premium"),
    textNode("p", "pb-slider-description", slider.description || slider.body_text || "Banner personal untuk highlight terbaru."),
    ctaButton(slider, { idPrefix, onNavigate, resolveCtaUrl }),
  );

  wrap.append(media, card);
  return wrap;
}

function minimalProductTemplate(slider, { idPrefix, onNavigate, resolveCtaUrl, count }) {
  const wrap = document.createElement("section");
  wrap.className = "pb-slider-inner pb-slider-minimal-inner";
  wrap.append(
    imagePanel(slider, "pb-slider-image-panel pb-slider-product-media"),
    productCopy(slider, { idPrefix, onNavigate, resolveCtaUrl }),
  );
  return wrap;
}

function slideTemplate(slider, options) {
  const templateKey = templateKeyFor(slider);
  if (SLIDER_SHAPE_TEMPLATES.includes(templateKey)) {
    return shapeTemplate(slider, options, templateKey);
  }
  if (templateKey === "full_image") {
    return fullImageTemplate(slider);
  }
  if (templateKey === "glassmorphism") {
    return glassmorphismTemplate(slider, options);
  }
  if (templateKey === "minimal_product") {
    return minimalProductTemplate(slider, options);
  }
  return elegantGradientTemplate(slider, options);
}

function fullImageTemplate(slider) {
  const wrap = document.createElement("section");
  wrap.className = "pb-slider-inner pb-slider-full-image-inner";
  wrap.append(imagePanel(slider, "pb-slider-full-image-panel"));
  return wrap;
}

/** Lapisan bentuk + ruang gambar sebuah desain bentuk (CSS: SHAPE_SLIDER_CSS). */
function shapeFrame(tagName, templateKey, imageUrl, alt) {
  const wrap = document.createElement(tagName);
  wrap.className = `pb-shape-inner pb-${templateKey.replace("_", "-")}`;
  const layer = (name) => {
    const node = document.createElement("span");
    node.className = `pb-shape-layer is-${name}`;
    node.setAttribute("aria-hidden", "true");
    return node;
  };
  const photo = document.createElement("span");
  photo.className = "pb-shape-photo";
  const url = normalizeImageUrl(imageUrl);
  if (url) {
    const image = document.createElement("img");
    image.src = url;
    image.alt = alt;
    image.loading = "eager";
    image.decoding = "async";
    image.className = "pb-shape-img";
    photo.append(image);
  } else {
    photo.append(createIcon("car", { className: "pb-shape-placeholder" }));
  }
  wrap.append(layer("a"), layer("b"), layer("c"), photo, layer("d"));
  return wrap;
}

function shapeTemplate(slider, { idPrefix, onNavigate, resolveCtaUrl }, templateKey) {
  const wrap = shapeFrame("section", templateKey, slider.image_url, slider.image_alt || slider.title || "Gambar slider");
  wrap.classList.add("pb-slider-inner");
  const copy = document.createElement("section");
  copy.className = "pb-shape-copy";
  copy.append(textNode("h2", "pb-shape-title", slider.title || "Promo pilihan"));
  const description = String(slider.description || slider.body_text || "").trim();
  if (description) {
    copy.append(textNode("p", "pb-shape-text", description));
  }
  const cta = ctaButton(slider, { idPrefix, onNavigate, resolveCtaUrl });
  cta.classList.add("pb-shape-cta");
  copy.append(cta);
  wrap.append(copy);
  return wrap;
}

/**
 * Gambar kecil sebuah desain untuk pilihan desain: bentuk yang sama dengan
 * slider aslinya, dengan garis pengganti judul, keterangan, dan tombol.
 * Foto di dalamnya bisa diganti lewat img.pb-shape-img.
 */
export function sliderDesignArt(templateKey, imageUrl = "") {
  injectSliderStyles();
  const key = SLIDER_SHAPE_TEMPLATES.includes(templateKey) ? templateKey : "full_image";
  const art = shapeFrame("span", key === "full_image" ? "shape_full" : key, imageUrl, "");
  art.classList.add("pb-shape-art");
  art.setAttribute("aria-hidden", "true");
  if (key !== "full_image") {
    const copy = document.createElement("span");
    copy.className = "pb-shape-copy";
    for (const name of ["is-1", "is-2", "is-pill"]) {
      const line = document.createElement("span");
      line.className = `pb-shape-line ${name}`;
      copy.append(line);
    }
    art.append(copy);
  }
  return art;
}

function productCopy(slider, { idPrefix, onNavigate, resolveCtaUrl }) {
  const copy = document.createElement("section");
  copy.className = "pb-slider-copy pb-slider-product-copy";
  copy.append(
    pill("Featured collection", "tag"),
    textNode("h1", "pb-slider-title", slider.title || "Pilihan unggulan"),
    textNode("p", "pb-slider-description", slider.description || slider.body_text || "Highlight produk terbaru dengan tampilan bersih."),
    ctaButton(slider, { idPrefix, onNavigate, resolveCtaUrl }),
  );
  return copy;
}

function imagePanel(slider, className) {
  const media = document.createElement("section");
  media.className = className;
  const imageUrl = normalizeImageUrl(slider.image_url);

  if (imageUrl) {
    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = slider.image_alt || slider.title || "Slider image";
    image.loading = "eager";
    image.className = "pb-slider-image";
    media.append(image);
  } else {
    media.append(createIcon("car", { className: "pb-slider-placeholder-icon" }));
  }

  return media;
}

function ctaButton(slider, { idPrefix, onNavigate, resolveCtaUrl }) {
  const text = slider.cta_text || "Lihat Detail";
  const url = typeof resolveCtaUrl === "function"
    ? String(resolveCtaUrl(slider.cta_url || "", slider) || "").trim()
    : String(slider.cta_url || "").trim();
  const button = Button({
    label: text,
    variant: "primary",
    onClick: () => {
      if (!url) return;
      if (url.startsWith("#/")) {
        const path = url.slice(1);
        if (onNavigate) {
          onNavigate(path);
        } else {
          navigateTo(path);
        }
        return;
      }
      if (url.startsWith("/")) {
        if (onNavigate) {
          onNavigate(url);
        } else {
          navigateTo(url);
        }
        return;
      }
      if (isBuyerPreviewFrame()) {
        showBuyerPreviewNotice();
        return;
      }
      window.location.href = url;
    },
    designHook: "shared.button.primary",
  });
  button.id = `${idPrefix}_slider_cta_button`;
  button.classList.add("pb-slider-cta");
  button.append(createIcon("arrowRight", { className: "block h-4 w-4 leading-none" }));
  return button;
}

function pill(label, icon) {
  const node = document.createElement("span");
  node.className = "pb-slider-pill";
  node.append(createIcon(icon, { className: "block h-3.5 w-3.5 leading-none" }), document.createTextNode(label));
  return node;
}

function carouselDots(count, activeIndex = 0) {
  const wrap = document.createElement("section");
  wrap.className = "pb-slider-dots";
  Array.from({ length: Math.max(1, Math.min(Number(count || 1), 5)) }).forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = index === activeIndex ? "pb-slider-dot pb-slider-dot-active" : "pb-slider-dot";
    dot.dataset.sliderIndex = String(index);
    dot.setAttribute("aria-label", `Tampilkan slider ${index + 1}`);
    dot.setAttribute("aria-current", index === activeIndex ? "true" : "false");
    wrap.append(dot);
  });
  return wrap;
}

function bindSliderDrag(section, track, {
  enabled,
  slideCount,
  getActiveIndex,
  onDrag,
  onSnapBack,
  onNext,
  onPrevious,
}) {
  if (!enabled) {
    return;
  }

  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let tracking = false;
  let dragging = false;
  let activeTouchId = null;
  const minSwipeDistance = 48;
  const maxVerticalDrift = 64;

  section.classList.add("pb-slider-swipeable");

  const isInteractiveTarget = (target) => target?.closest?.("button,a,input,select,textarea");

  const beginDrag = (clientX, clientY, target) => {
    if (isInteractiveTarget(target)) {
      return;
    }
    tracking = true;
    dragging = false;
    startX = clientX;
    startY = clientY;
    lastX = clientX;
    section.dispatchEvent(new CustomEvent("pb-slider:pause"));
  };

  const moveDrag = (clientX, clientY) => {
    if (!tracking) {
      return false;
    }

    const deltaX = clientX - startX;
    const deltaY = clientY - startY;
    lastX = clientX;

    if (!dragging && Math.abs(deltaY) > maxVerticalDrift && Math.abs(deltaY) > Math.abs(deltaX)) {
      tracking = false;
      onSnapBack();
      section.dispatchEvent(new CustomEvent("pb-slider:resume"));
      return false;
    }

    if (Math.abs(deltaX) < 8) {
      return false;
    }

    dragging = true;
    track.classList.add("pb-slider-track-dragging");
    onDrag(resistanceOffset(deltaX, getActiveIndex(), slideCount));
    return true;
  };

  const endDrag = (clientY) => {
    if (!tracking) {
      return;
    }
    tracking = false;
    track.classList.remove("pb-slider-track-dragging");
    const deltaX = lastX - startX;
    const deltaY = clientY - startY;

    if (Math.abs(deltaX) < minSwipeDistance || Math.abs(deltaY) > maxVerticalDrift) {
      onSnapBack();
      section.dispatchEvent(new CustomEvent("pb-slider:resume"));
      return;
    }

    if (deltaX < 0) {
      onNext();
      return;
    }
    onPrevious();
  };

  const cancelDrag = () => {
    tracking = false;
    dragging = false;
    track.classList.remove("pb-slider-track-dragging");
    onSnapBack();
    section.dispatchEvent(new CustomEvent("pb-slider:resume"));
  };

  section.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }
    beginDrag(event.clientX, event.clientY, event.target);
    if (tracking && section.setPointerCapture) {
      section.setPointerCapture(event.pointerId);
    }
  });

  section.addEventListener("pointermove", (event) => {
    if (moveDrag(event.clientX, event.clientY)) {
      event.preventDefault();
    }
  });

  section.addEventListener("pointerup", (event) => {
    endDrag(event.clientY);
    if (section.hasPointerCapture?.(event.pointerId)) {
      section.releasePointerCapture(event.pointerId);
    }
  });

  section.addEventListener("pointercancel", (event) => {
    cancelDrag();
    if (section.hasPointerCapture?.(event.pointerId)) {
      section.releasePointerCapture(event.pointerId);
    }
  });

  section.addEventListener("touchstart", (event) => {
    if (activeTouchId !== null || !event.changedTouches.length) {
      return;
    }
    const touch = event.changedTouches[0];
    activeTouchId = touch.identifier;
    beginDrag(touch.clientX, touch.clientY, event.target);
  }, { passive: true });

  section.addEventListener("touchmove", (event) => {
    if (activeTouchId === null) {
      return;
    }
    const touch = findTouch(event.changedTouches, activeTouchId);
    if (!touch) {
      return;
    }
    if (moveDrag(touch.clientX, touch.clientY)) {
      event.preventDefault();
    }
  }, { passive: false });

  section.addEventListener("touchend", (event) => {
    if (activeTouchId === null) {
      return;
    }
    const touch = findTouch(event.changedTouches, activeTouchId);
    if (!touch) {
      return;
    }
    activeTouchId = null;
    endDrag(touch.clientY);
  }, { passive: true });

  section.addEventListener("touchcancel", () => {
    activeTouchId = null;
    cancelDrag();
  }, { passive: true });
}

function findTouch(touches, identifier) {
  return Array.from(touches).find((touch) => touch.identifier === identifier) ?? null;
}

function resistanceOffset(deltaX, activeIndex, slideCount) {
  const atFirstSlide = activeIndex <= 0;
  const atLastSlide = activeIndex >= slideCount - 1;
  if ((atFirstSlide && deltaX > 0) || (atLastSlide && deltaX < 0)) {
    return deltaX * 0.32;
  }
  return deltaX;
}

function syncCarouselDots(wrap, activeIndex) {
  wrap.querySelectorAll("[data-slider-index]").forEach((dot) => {
    const active = Number(dot.dataset.sliderIndex) === Number(activeIndex);
    dot.className = active ? "pb-slider-dot pb-slider-dot-active" : "pb-slider-dot";
    dot.setAttribute("aria-current", active ? "true" : "false");
  });
}

function normalizeSliders(sliders) {
  return (Array.isArray(sliders) ? sliders : [])
    .filter(Boolean)
    .filter((slider) => slider.is_active !== false)
    .sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0))
    .slice(0, 5);
}

function wrapIndex(index, total) {
  if (total <= 0) return 0;
  return ((Number(index) % total) + total) % total;
}

function templateKeyFor(slider) {
  if (SLIDER_SHAPE_TEMPLATES.includes(slider?.template_key)) {
    return slider.template_key;
  }
  return Object.prototype.hasOwnProperty.call(TEMPLATE_LABELS, slider?.template_key)
    ? slider.template_key
    : "elegant_gradient";
}

function animationKeyFor(slider) {
  const key = String(slider?.animation_key || "fade");
  return ["fade", "slide", "zoom", "rise", "none"].includes(key) ? key : "fade";
}

function normalizeImageUrl(url) {
  const value = String(url ?? "").trim();
  if (!value) return "";
  if (/^(https?:|data:|blob:)/.test(value) || value.startsWith("/")) return value;
  return `/${value}`;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}

/**
 * Kelas pembungkus yang memakai tampilan HP slider di layar mana pun, mis.
 * pratinjau Slider Showroom di dashboard pemilik (seller/pages/slidersPage.js).
 */
export const SLIDER_PHONE_SCOPE_CLASS = "pb-slider-phone-scope";

/**
 * Kelas pembungkus untuk slider pendek (tinggi sekitar 144 px, mis. Beranda
 * HP pembeli, buyer/components/buyerMobileHome.js). Desain bertulisan
 * (Gradasi, Kartu kaca, Gambar dan teks) disusun berdampingan, tanpa label
 * kecil di atas judul, supaya judul, keterangan, dan tombol muat. Desain
 * Gambar penuh tidak berubah.
 */
export const SLIDER_COMPACT_CLASS = "pb-slider-compact";
const COMPACT_SLIDER_CSS = `.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-inner:not(.pb-slider-full-image-inner){grid-template-columns:minmax(0,1fr) 38%;grid-template-rows:minmax(0,1fr);align-items:stretch;align-content:stretch;gap:10px;padding:12px 12px 12px 14px}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-inner.pb-slider-glass-inner{grid-template-columns:38% minmax(0,1fr);padding:10px}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-image-panel{order:2;width:100%;height:100%;min-height:0;aspect-ratio:auto;border-radius:10px}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-glass-inner .pb-slider-image-panel{order:1}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-copy,.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-glass-card{order:1;align-content:center;gap:5px;max-width:100%;min-height:0}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-glass-inner .pb-slider-glass-card{order:2;padding:8px 10px;border-radius:12px;box-shadow:none}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-pill{display:none}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-title{font-size:15px;line-height:1.12;-webkit-line-clamp:2}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-description{font-size:10px;line-height:1.3;-webkit-line-clamp:2}.pb-slider-compact .pb-slider-banner.pb-slider-context-buyer .pb-slider-cta{min-height:26px!important;padding:4px 10px!important;font-size:10px!important}`;

// Aturan slider untuk HP: dipakai di layar kecil, kolom HP (mobileRules),
// dan di dalam SLIDER_PHONE_SCOPE_CLASS.
const PHONE_SLIDER_CSS = `.pb-slider-banner{aspect-ratio:16/6.4;border-radius:16px}.pb-slider-side-peek{border-radius:0}.pb-slider-item{flex-basis:78%;border-radius:12px}.pb-slider-item-before-active{border-radius:0 12px 12px 0}.pb-slider-item-after-active{border-radius:12px 0 0 12px}.pb-slider-item-active{border-radius:12px}.pb-slider-track{gap:10px}.pb-slider-context-buyer:not(.pb-slider-side-peek){aspect-ratio:auto;min-height:250px}.pb-slider-inner{grid-template-columns:minmax(0,58%) minmax(86px,42%);gap:9px;padding:12px}#pubcat_slider_banner .pb-slider-inner,#byr_slider_banner .pb-slider-inner{padding-top:9px;padding-bottom:9px}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-inner{grid-template-columns:1fr;grid-template-rows:minmax(78px,42%) minmax(0,1fr);align-content:start;gap:7px;padding:11px 12px 28px}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-glass-inner,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-minimal-inner{grid-template-columns:1fr;grid-template-rows:minmax(78px,42%) minmax(0,1fr)}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-image-panel,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-product-media{order:1;min-height:0;aspect-ratio:16/7;width:100%;height:auto}.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-copy,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-glass-card,.pb-slider-context-buyer:not(.pb-slider-side-peek) .pb-slider-product-copy{order:2}.pb-slider-full-image-inner{padding:0}.pb-slider-glass-inner{grid-template-columns:minmax(86px,42%) minmax(0,58%)}.pb-slider-copy,.pb-slider-glass-card{gap:6px}.pb-slider-context-buyer .pb-slider-copy,.pb-slider-context-buyer .pb-slider-glass-card{gap:4px;max-width:100%}.pb-slider-title{font-size:13.3px;line-height:1.08}.pb-slider-context-buyer .pb-slider-title{font-size:11.6px;line-height:1.08;-webkit-line-clamp:2}.pb-slider-description{font-size:8.3px;line-height:1.32}.pb-slider-context-buyer .pb-slider-description{font-size:8px;line-height:1.25;-webkit-line-clamp:1}.pb-slider-pill{padding:4px 7px;font-size:8px}.pb-slider-context-buyer .pb-slider-pill{padding:3px 6px;font-size:8px}.pb-slider-glass-card{border-radius:14px;padding:10px}.pb-slider-context-buyer .pb-slider-glass-card{padding:8px}.pb-slider-image-panel{border-radius:14px}.pb-slider-full-image-panel{border-radius:inherit}.pb-slider-cta{min-height:30px!important;padding:5px 9px!important;font-size:8.3px!important}.pb-slider-context-buyer .pb-slider-cta{min-height:26px!important;padding:4px 8px!important;font-size:8px!important}.pb-slider-dots{bottom:8px}.pb-slider-dot{width:6px;height:6px}.pb-slider-dot-active{width:16px}`;

// Tepi gelombang (desain Gelombang): path di kotak 100 x 100 yang direntangkan,
// digeser ke kiri sejauh dx untuk garis aksennya.
const waveMask = (dx = 0) => {
  const x = (value) => value - dx;
  const path = `M${x(38)} 0C${x(20)} 20 ${x(52)} 40 ${x(32)} 62C${x(18)} 78 ${x(24)} 90 ${x(36)} 100H100V0Z`;
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='${path}'/></svg>`)}")`;
};
const mask = (value) => `-webkit-mask-image:${value};mask-image:${value};-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat`;

const SHAPE_SLIDER_CSS = [
  // Dasar: warna dari --pb-slider-tone (warna header showroom) di wadah slider.
  `.pb-shape-inner{--sh-tone:var(--pb-slider-tone,#2d6d70);--sh-ink:color-mix(in srgb,var(--sh-tone) 62%,#000000);--sh-deep:color-mix(in srgb,var(--sh-tone) 38%,#000000);--sh-soft:color-mix(in srgb,var(--sh-tone) 15%,#ffffff);--sh-paper:color-mix(in srgb,var(--sh-tone) 5%,#ffffff);--sh-gold:#f2c66d;--sh-cta-bg:#ffffff;--sh-cta-fg:var(--sh-ink);position:absolute;inset:0;display:block;overflow:hidden;container-type:size;isolation:isolate;color:#ffffff}`,
  `.pb-slider-banner .pb-slider-inner.pb-shape-inner{display:block;padding:0!important}`,
  `.pb-shape-inner>*{position:absolute;display:block}`,
  `.pb-shape-layer{pointer-events:none}`,
  `.pb-shape-photo{z-index:2;overflow:hidden;background:var(--sh-soft)}`,
  `.pb-shape-img{display:block;width:100%;height:100%;object-fit:cover}`,
  `.pb-shape-placeholder{position:absolute;inset:0;display:grid;place-items:center;font-size:24cqh;color:var(--sh-ink);opacity:.35}`,
  `.pb-shape-copy{z-index:5;top:0;bottom:0;left:5.4cqw;width:47cqw;display:grid;align-content:center;justify-items:start;gap:2.6cqh;min-width:0}`,
  `.pb-shape-title{margin:0;font-size:clamp(12px,10.6cqh,26px);line-height:1.14;font-weight:850;letter-spacing:-.005em;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}`,
  `.pb-shape-text{margin:0;font-size:clamp(9px,6.8cqh,15px);line-height:1.38;font-weight:600;opacity:.9;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}`,
  `.pb-slider-banner .pb-shape-inner .pb-slider-cta.pb-shape-cta{margin-top:1.8cqh;min-height:clamp(22px,18cqh,38px)!important;padding:0 clamp(9px,7.6cqh,16px)!important;gap:clamp(4px,3.4cqh,7px)!important;border:0!important;border-radius:999px!important;background:var(--sh-cta-bg)!important;color:var(--sh-cta-fg)!important;font-size:clamp(9px,6.9cqh,14px)!important;font-weight:800!important;box-shadow:0 4px 14px rgba(0,0,0,.16)}`,
  `.pb-slider-banner .pb-shape-inner .pb-shape-cta>i,.pb-slider-banner .pb-shape-inner .pb-shape-cta>svg{width:1.05em!important;height:1.05em!important;font-size:1em}`,
  `.pb-shape-line{position:static!important;display:block;height:8cqh;border-radius:999px;background:currentColor}`,
  `.pb-shape-line.is-1{width:78%}`,
  `.pb-shape-line.is-2{width:54%;opacity:.55}`,
  `.pb-shape-line.is-pill{width:40%;height:14cqh;margin-top:2.5cqh;background:var(--sh-cta-bg);opacity:1}`,
  `.pb-shape-art .pb-shape-copy{gap:6cqh}`,
  // Gambar penuh (hanya gambar pilihan desain).
  `.pb-shape-full{background:var(--sh-ink)}.pb-shape-full .pb-shape-photo{inset:0}`,
  // Segitiga: latar warna showroom, foto di segitiga sudut kanan dengan dua garis aksen sejajar.
  `.pb-shape-triangle{background:radial-gradient(130% 160% at 0% 0%,var(--sh-tone) 0%,var(--sh-ink) 52%,var(--sh-deep) 100%);--sh-cta-bg:var(--sh-gold);--sh-cta-fg:var(--sh-deep)}`,
  `.pb-shape-triangle .is-a{inset:0;z-index:1;background:rgba(255,255,255,.12);clip-path:polygon(88% 0,100% 0,100% 100%,27% 100%)}`,
  `.pb-shape-triangle .is-b{inset:0;z-index:1;background:var(--sh-gold);clip-path:polygon(95.4% 0,100% 0,100% 100%,34.4% 100%)}`,
  `.pb-shape-triangle .is-c{left:0;top:0;width:36cqw;height:64cqh;z-index:1;background-image:radial-gradient(rgba(255,255,255,.2) 1px,transparent 1.6px);background-size:9px 9px;${mask("linear-gradient(140deg,#000 0%,transparent 72%)")}}`,
  `.pb-shape-triangle .pb-shape-photo{inset:0 0 0 39%;clip-path:polygon(100% 0,100% 100%,0 100%)}`,
  `.pb-shape-triangle .is-d{display:none}`,
  // Lingkaran: latar terang, foto bulat berbingkai putih, lingkaran besar lembut, cincin putus-putus, titik emas.
  `.pb-shape-circle{background:radial-gradient(90% 140% at 0% 0%,#ffffff 0%,var(--sh-paper) 55%,var(--sh-soft) 160%);color:var(--sh-deep);--sh-cta-bg:var(--sh-ink);--sh-cta-fg:#ffffff}`,
  `.pb-shape-circle .is-a{z-index:1;width:156cqh;height:156cqh;right:-40cqh;top:-28cqh;border-radius:50%;background:var(--sh-soft)}`,
  `.pb-shape-circle .is-b{z-index:1;width:98cqh;height:98cqh;top:1cqh;right:calc(6cqw - 8cqh);border-radius:50%;border:1.5px dashed color-mix(in srgb,var(--sh-tone) 50%,transparent)}`,
  `.pb-shape-circle .pb-shape-photo{width:82cqh;height:82cqh;top:9cqh;right:6cqw;border-radius:50%;box-shadow:0 0 0 2.5px #ffffff,0 10px 26px color-mix(in srgb,var(--sh-ink) 30%,transparent)}`,
  `.pb-shape-circle .is-c{z-index:3;width:13cqh;height:13cqh;top:9cqh;right:calc(6cqw + 70cqh);border-radius:50%;background:var(--sh-gold);box-shadow:0 0 0 2.5px #ffffff}`,
  `.pb-shape-circle .is-d{z-index:3;width:7cqh;height:7cqh;bottom:11cqh;right:calc(6cqw - 1cqh);border-radius:50%;background:var(--sh-tone)}`,
  `.pb-shape-circle .pb-shape-text{color:#4b5563;opacity:1}`,
  // Miring: latar gradasi warna showroom, foto terpotong miring dengan garis emas dan putih.
  `.pb-shape-slant{background:linear-gradient(110deg,var(--sh-deep) 0%,var(--sh-ink) 50%,var(--sh-tone) 100%)}`,
  `.pb-shape-slant .is-a{inset:0;z-index:1;background:var(--sh-gold);clip-path:polygon(63.4% 0,65% 0,53% 100%,51.4% 100%)}`,
  `.pb-shape-slant .is-b{inset:0;z-index:1;background:rgba(255,255,255,.4);clip-path:polygon(59.6% 0,60.4% 0,48.4% 100%,47.6% 100%)}`,
  `.pb-shape-slant .is-c{z-index:1;width:90cqh;height:90cqh;left:-26cqh;top:-38cqh;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.16),transparent 68%)}`,
  `.pb-shape-slant .pb-shape-photo{inset:0 0 0 56%;clip-path:polygon(27.3% 0,100% 0,100% 100%,0 100%)}`,
  `.pb-shape-slant .is-d{display:none}`,
  `.pb-shape-slant .pb-shape-copy{width:44cqw}`,
  // Jendela: latar krem, foto di bingkai lengkung seperti jendela, lengkung lembut berlapis di belakang, garis bingkai, matahari emas.
  `.pb-shape-arch{background:linear-gradient(135deg,#fffdf9 0%,color-mix(in srgb,var(--sh-tone) 7%,#fbf5ec) 100%);color:var(--sh-deep);--sh-cta-bg:var(--sh-ink);--sh-cta-fg:#ffffff}`,
  `.pb-shape-arch .is-a{z-index:1;width:62cqw;height:30cqh;right:-8cqw;bottom:-15cqh;border-radius:50%;background:var(--sh-soft)}`,
  `.pb-shape-arch .is-b{z-index:1;width:62cqh;height:76cqh;bottom:0;right:calc(9cqw + 52cqh);border-radius:999px 999px 0 0;background:var(--sh-soft)}`,
  `.pb-shape-arch .pb-shape-photo{width:70cqh;height:90cqh;bottom:0;right:9cqw;border-radius:999px 999px 0 0;box-shadow:0 0 0 2.5px #ffffff}`,
  `.pb-shape-arch .is-c{z-index:3;width:20cqh;height:20cqh;top:7cqh;right:calc(9cqw - 5cqh);border-radius:50%;background:var(--sh-gold);box-shadow:0 6px 16px rgba(242,198,109,.45)}`,
  `.pb-shape-arch .is-d{z-index:1;width:82cqh;height:96cqh;bottom:0;right:calc(9cqw - 6cqh);border:1.5px solid color-mix(in srgb,var(--sh-tone) 42%,transparent);border-bottom:0;border-radius:999px 999px 0 0}`,
  `.pb-shape-arch .pb-shape-text{color:#4b5563;opacity:1}`,
  // Gelombang: latar warna showroom, foto bertepi gelombang dengan dua garis aksen.
  `.pb-shape-wave{background:linear-gradient(125deg,var(--sh-ink) 0%,var(--sh-deep) 100%);--sh-cta-bg:var(--sh-gold);--sh-cta-fg:var(--sh-deep)}`,
  `.pb-shape-wave .is-a{inset:0 0 0 40%;z-index:1;background:rgba(255,255,255,.12);${mask(waveMask(15))}}`,
  `.pb-shape-wave .is-b{inset:0 0 0 40%;z-index:1;background:var(--sh-gold);${mask(waveMask(6))}}`,
  `.pb-shape-wave .is-c{z-index:1;width:64cqh;height:64cqh;left:-18cqh;bottom:-30cqh;border-radius:50%;border:1.5px solid rgba(255,255,255,.14)}`,
  `.pb-shape-wave .pb-shape-photo{inset:0 0 0 40%;${mask(waveMask(0))}}`,
  `.pb-shape-wave .is-d{display:none}`,
  // Tulisan putih di latar gelap: bayangan tipis supaya tetap terbaca.
  `.pb-shape-triangle .pb-shape-title,.pb-shape-slant .pb-shape-title,.pb-shape-wave .pb-shape-title{text-shadow:0 1px 2px rgba(0,0,0,.22)}`,
  // Animasi pilihan pemilik: tulisan dan foto.
  `.pb-slider-anim-fade .pb-shape-copy{animation:pbSliderFade .45s ease both}`,
  `.pb-slider-anim-slide .pb-shape-copy{animation:pbSliderSlide .48s ease both}`,
  `.pb-slider-anim-rise .pb-shape-copy{animation:pbSliderRise .48s ease both}`,
  `.pb-slider-anim-zoom .pb-shape-img{animation:pbShapeZoom .7s ease both}`,
  `.pb-slider-initial-static .pb-shape-copy,.pb-slider-initial-static .pb-shape-img{animation:none!important}`,
  `@keyframes pbShapeZoom{from{transform:scale(1.1)}to{transform:scale(1)}}`,
].join("");

function injectSliderStyles() {
  if (styleInjected || typeof document === "undefined") {
    return;
  }
  styleInjected = true;
  const style = document.createElement("style");
  style.id = "pb-slider-banner-styles";
  style.textContent = `
    .pb-slider-banner{position:relative;overflow:hidden;aspect-ratio:16/5;border-radius:24px;box-shadow:0 22px 58px rgba(15,23,42,.11)}
    .pb-slider-side-peek{border-radius:0;box-shadow:none}
    .pb-slider-layout-pending{visibility:hidden}
    .pb-slider-swipeable{touch-action:pan-y;cursor:grab}
    .pb-slider-swipeable:active{cursor:grabbing}
    .pb-slider-track{position:absolute;inset:0;display:flex;gap:16px;overflow:visible;will-change:transform;transition:transform .46s cubic-bezier(.2,.8,.2,1)}
    .pb-slider-track-dragging{transition:none}
    .pb-slider-item{position:relative;flex:0 0 78%;height:100%;overflow:hidden;border-radius:14px;transform:scale(1);opacity:1;transition:opacity .24s ease,transform .24s ease}
    .pb-slider-item-before-active{border-radius:0 14px 14px 0}
    .pb-slider-item-after-active{border-radius:14px 0 0 14px}
    .pb-slider-item-active{border-radius:14px;box-shadow:0 22px 58px rgba(15,23,42,.11);transform:scale(1);opacity:1}
    .pb-slider-inner{position:absolute;inset:0;padding:24px;display:grid;grid-template-columns:minmax(0,58%) minmax(112px,42%);align-items:center;gap:18px;isolation:isolate}
    #pubcat_slider_banner .pb-slider-inner{padding-top:18px;padding-bottom:18px}
    .pb-slider-gradient-inner{background:linear-gradient(135deg,#eab676 0%,#c53030 48%,#111827 100%);color:#fff}
    .pb-slider-glass-inner{grid-template-columns:minmax(112px,42%) minmax(0,58%);background:linear-gradient(135deg,#f8fafc 0%,#f5ece1 54%,#e0eff7 100%);color:#111827}
    .pb-slider-minimal-inner{background:#fff;color:#111827;border:1px solid rgba(226,232,240,.9)}
    .pb-slider-full-image-inner{display:block;padding:0;background:#111827}
    .pb-slider-copy{position:relative;z-index:2;display:grid;align-content:center;justify-items:start;gap:10px;min-width:0;max-width:560px}
    .pb-slider-title{font-size:24.9px;line-height:1.08;font-weight:900;letter-spacing:0;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    .pb-slider-description{max-width:32rem;font-size:11.6px;line-height:1.5;font-weight:650;color:currentColor;opacity:.82;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    .pb-slider-pill{display:inline-flex;align-items:center;gap:7px;max-width:100%;border-radius:999px;background:rgba(255,255,255,.16);padding:7px 11px;font-size:9.1px;font-weight:900;text-transform:uppercase;letter-spacing:0;color:currentColor;white-space:nowrap}
    .pb-slider-image-panel{position:relative;z-index:1;display:grid;place-items:center;height:100%;min-height:0;border-radius:24px;background:rgba(255,255,255,.15);overflow:hidden}
    .pb-slider-image{display:block;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 24px 28px rgba(15,23,42,.22))}
    .pb-slider-full-image-panel{position:absolute;inset:0;display:block;border-radius:inherit;background:#111827;overflow:hidden}
    .pb-slider-full-image-panel .pb-slider-image{width:100%;height:100%;object-fit:cover;filter:none}
    .pb-slider-full-image-panel .pb-slider-placeholder-icon{position:absolute;inset:0;display:grid;place-items:center;color:#fff}
    .pb-slider-placeholder-icon{font-size:59.8px;opacity:.24}
    .pb-slider-glass-card{position:relative;z-index:2;display:grid;align-content:center;justify-items:start;gap:10px;min-width:0;border:1px solid rgba(255,255,255,.72);background:rgba(255,255,255,.58);border-radius:22px;padding:18px;box-shadow:0 18px 48px rgba(15,23,42,.10);backdrop-filter:blur(18px)}
    .pb-slider-product-copy{padding:0}
    .pb-slider-product-media{order:2}
    .pb-slider-product-copy{order:1}
    .pb-slider-cta{box-shadow:0 0 0 rgba(30,129,176,0);transition:transform .18s ease,box-shadow .18s ease,filter .18s ease}
    .pb-slider-cta:hover{transform:translateY(-1px);box-shadow:0 14px 34px rgba(30,129,176,.28);filter:brightness(1.02)}
    .pb-slider-dots{position:absolute;left:0;right:0;bottom:18px;z-index:3;display:flex;justify-content:center;gap:8px}
    .pb-slider-dot{width:9px;height:9px;border:0;border-radius:999px;background:rgba(255,255,255,.56);padding:0;cursor:pointer;transition:width .22s ease,background .22s ease,transform .22s ease}
    .pb-slider-dot:hover{transform:translateY(-1px);background:rgba(255,255,255,.78)}
    .pb-slider-dot-active{width:24px;background:#1e81b0}
    .pb-slider-minimal-inner .pb-slider-dot{background:#cbd5e1}.pb-slider-minimal-inner .pb-slider-dot-active{background:#1e81b0}
    .pb-slider-anim-fade .pb-slider-copy,.pb-slider-anim-fade .pb-slider-glass-card{animation:pbSliderFade .45s ease both}
    .pb-slider-anim-slide .pb-slider-copy,.pb-slider-anim-slide .pb-slider-glass-card{animation:pbSliderSlide .48s ease both}
    .pb-slider-anim-zoom .pb-slider-image{animation:pbSliderZoom .62s ease both}
    .pb-slider-anim-rise .pb-slider-copy,.pb-slider-anim-rise .pb-slider-glass-card{animation:pbSliderRise .48s ease both}
    .pb-slider-initial-static .pb-slider-copy,.pb-slider-initial-static .pb-slider-glass-card,.pb-slider-initial-static .pb-slider-image{animation:none!important}
    .pb-slider-floating-media{animation:pbSliderFloat 4.8s ease-in-out infinite}
    .pb-slider-direction-next .pb-slider-item-active .pb-slider-inner{animation:pbSliderCarouselNext .58s cubic-bezier(.2,.8,.2,1) both}
    .pb-slider-direction-prev .pb-slider-item-active .pb-slider-inner{animation:pbSliderCarouselPrev .58s cubic-bezier(.2,.8,.2,1) both}
    @keyframes pbSliderFade{from{opacity:0}to{opacity:1}}
    @keyframes pbSliderSlide{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:translateX(0)}}
    @keyframes pbSliderZoom{from{opacity:.82;transform:scale(.97)}to{opacity:1;transform:scale(1)}}
    @keyframes pbSliderRise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
    @keyframes pbSliderFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
    @keyframes pbSliderCarouselNext{0%{opacity:0;transform:translateX(24px) scale(.985);filter:blur(4px)}100%{opacity:1;transform:translateX(0) scale(1);filter:blur(0)}}
    @keyframes pbSliderCarouselPrev{0%{opacity:0;transform:translateX(-24px) scale(.985);filter:blur(4px)}100%{opacity:1;transform:translateX(0) scale(1);filter:blur(0)}}
    ${mobileRules("(max-width:640px)", PHONE_SLIDER_CSS)}
    ${desktopRules("(min-width:641px) and (max-width:1023px)", `.pb-slider-banner{aspect-ratio:16/7.2}.pb-slider-item{flex-basis:78%;border-radius:14px}.pb-slider-item-before-active{border-radius:0 14px 14px 0}.pb-slider-item-after-active{border-radius:14px 0 0 14px}.pb-slider-item-active{border-radius:14px}.pb-slider-track{gap:14px}.pb-slider-inner{padding:20px;gap:14px}#pubcat_slider_banner .pb-slider-inner{padding-top:15px;padding-bottom:15px}.pb-slider-title{font-size:19.9px}.pb-slider-description{font-size:10.8px}.pb-slider-glass-card{padding:15px}`)}
    ${scopeSelectors(PHONE_SLIDER_CSS, `:where(.${SLIDER_PHONE_SCOPE_CLASS})`)}
    ${COMPACT_SLIDER_CSS}
    ${SHAPE_SLIDER_CSS}
    @media (prefers-reduced-motion:reduce){.pb-slider-banner *{animation:none!important;transition:none!important}}
  `;
  document.head.append(style);
}
