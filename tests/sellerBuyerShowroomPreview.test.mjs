import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

// Tanpa browser: window dibuat seadanya hanya untuk pemeriksaan bingkai.
const frame = await import("../public/assets/js/core/buyerPreviewFrame.js");

function withWindow(fake, run) {
  const previous = globalThis.window;
  globalThis.window = fake;
  try {
    return run();
  } finally {
    if (previous === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = previous;
    }
  }
}

const framed = () => {
  const self = { name: frame.BUYER_PREVIEW_FRAME_NAME, location: { href: "https://carlynk.id/toko-jaya", origin: "https://carlynk.id" } };
  self.parent = {};
  return self;
};

test("preview mode only inside a frame with the buyer preview name", () => {
  withWindow(framed(), () => assert.equal(frame.isBuyerPreviewFrame(), true));
  withWindow({ ...framed(), name: "" }, () => assert.equal(frame.isBuyerPreviewFrame(), false, "Another frame is a normal page."));
  const top = { name: frame.BUYER_PREVIEW_FRAME_NAME };
  top.parent = top;
  withWindow(top, () => assert.equal(frame.isBuyerPreviewFrame(), false, "A tab with that name is still a normal page."));
});

test("inside the frame the preview note goes to the seller page, which answers", async () => {
  const sent = [];
  const timers = new Map();
  const listeners = [];
  let seq = 0;
  const self = framed();
  self.parent = { postMessage: (data, target) => sent.push({ data, target }) };
  self.setTimeout = (fn) => {
    timers.set(++seq, fn);
    return seq;
  };
  self.clearTimeout = (id) => timers.delete(id);
  self.addEventListener = (type, fn) => {
    if (type === "message") listeners.push(fn);
  };
  withWindow(self, () => {
    frame.showBuyerPreviewNotice();
    assert.equal(sent.length, 1, "note is sent to the seller page");
    assert.equal(sent[0].data.type, frame.BUYER_PREVIEW_NOTICE_MESSAGE);
    assert.equal(Object.keys(sent[0].data).sort().join(","), "id,type", "only kind and number, no text");
    assert.equal(timers.size, 1, "in-frame fallback waits for the answer");
    listeners.forEach((fn) => fn({ source: {}, data: { type: frame.BUYER_PREVIEW_NOTICE_ACK, id: sent[0].data.id } }));
    assert.equal(timers.size, 1, "an answer from another window is ignored");
    listeners.forEach((fn) => fn({ source: self.parent, data: { type: frame.BUYER_PREVIEW_NOTICE_ACK, id: sent[0].data.id } }));
    assert.equal(timers.size, 0, "the seller page's answer cancels the fallback");
  });

  const preview = await read("../public/assets/js/modules/seller/components/sellerBuyerShowroomPreview.js");
  assert.match(preview, /receiveBuyerPreviewNotices\(\(\) => originOf\(src\)\)/);
  assert.match(preview, /stopNotices\(\);/);
});

test("only showroom and car detail pages can be opened inside the frame", () => {
  frame.setBuyerPreviewPathFilter((path) => path === "/toko-jaya" || path.startsWith("/toko-jaya/"));
  try {
    withWindow(framed(), () => {
      assert.equal(frame.buyerPreviewAllowsPath("/toko-jaya"), true);
      assert.equal(frame.buyerPreviewAllowsPath("/toko-jaya/avanza-77"), true);
      assert.equal(frame.buyerPreviewAllowsPath("/buyer/favorites"), false);
      assert.equal(frame.buyerPreviewAllowsPath("/login"), false);
    });
    withWindow({ ...framed(), name: "" }, () => {
      assert.equal(frame.buyerPreviewAllowsPath("/buyer/favorites"), true, "Outside the frame nothing changes.");
    });
  } finally {
    frame.setBuyerPreviewPathFilter(null);
  }
});

test("links leaving the page are recognised: WhatsApp, phone, other sites, new tabs", () => {
  const link = (href, target = "") => ({ getAttribute: (name) => (name === "href" ? href : name === "target" ? target : null) });
  withWindow(framed(), () => {
    assert.equal(frame.opensOutside(link("/toko-jaya/avanza-77")), false);
    assert.equal(frame.opensOutside(link("#atas")), false);
    assert.equal(frame.opensOutside(link("https://carlynk.id/toko-jaya")), false);
    assert.equal(frame.opensOutside(link("https://wa.me/6281234567890")), true);
    assert.equal(frame.opensOutside(link("whatsapp://send?phone=62812")), true);
    assert.equal(frame.opensOutside(link("tel:0812")), true);
    assert.equal(frame.opensOutside(link("/toko-jaya", "_blank")), true);
  });
});

test("buyer showroom address uses the seller page's own host and the showroom address", async () => {
  globalThis.window = { location: { protocol: "https:", host: "showroom.carlynk.id", hostname: "showroom.carlynk.id" } };
  try {
    const { buyerShowroomPreviewUrl } = await import("../public/assets/js/modules/seller/components/sellerBuyerShowroomPreview.js");
    // Bawaan: alamat halaman seller sendiri, supaya file yang sudah diunduh dipakai ulang.
    assert.equal(buyerShowroomPreviewUrl("toko-jaya"), "https://showroom.carlynk.id/toko-jaya");
    assert.equal(buyerShowroomPreviewUrl("toko-jaya", { protocol: "https:", host: "carlynk.id" }), "https://carlynk.id/toko-jaya");
    assert.equal(buyerShowroomPreviewUrl("a b", { protocol: "https:", host: "carlynk.id" }), "https://carlynk.id/a%20b");
    assert.equal(buyerShowroomPreviewUrl("", { protocol: "https:", host: "carlynk.id" }), "");
    assert.equal(buyerShowroomPreviewUrl(null, { protocol: "https:", host: "carlynk.id" }), "");
  } finally {
    delete globalThis.window;
  }
});

test("frame guards sit at every place that sends or leaves the page", async () => {
  const [router, api, app, footer, contact, slider, lastViewed, carsPage] = await Promise.all([
    read("../public/assets/js/core/router.js"),
    read("../public/assets/js/core/apiClient.js"),
    read("../public/assets/js/core/app.js"),
    read("../public/assets/js/modules/buyer/components/buyerCapsuleFooterNav.js"),
    read("../public/assets/js/modules/public/services/publicContactService.js"),
    read("../public/assets/js/ui/composites/sliderBanner.js"),
    read("../public/assets/js/utils/lastViewedPublicContext.js"),
    read("../public/assets/js/modules/seller/pages/carsPage.js"),
  ]);
  assert.match(router, /if \(!buyerPreviewAllowsPath\(target\)\)/, "Navigation outside the showroom is blocked.");
  assert.match(api, /String\(method\)\.toUpperCase\(\) !== "GET" && isBuyerPreviewFrame\(\)/, "Nothing but reading is sent.");
  assert.match(app, /if \(isBuyerPreviewFrame\(\)\) \{\s*authStore\.setContext\(\{ user: null/, "The frame shows a guest, not the seller.");
  assert.match(app, /BUYER_PREVIEW_ROUTE_NAMES\.includes/);
  assert.match(footer, /function openWhatsAppForm\(\) \{[\s\S]{0,160}isBuyerPreviewFrame\(\)/);
  assert.match(contact, /openWhatsAppConsultation\(car = null\) \{\s*if \(isBuyerPreviewFrame\(\)\)/);
  assert.match(slider, /if \(isBuyerPreviewFrame\(\)\) \{\s*showBuyerPreviewNotice\(\);\s*return;\s*\}\s*window\.location\.href = url;/);
  assert.match(lastViewed, /isBuyerPreviewFrame\(\)\) \{\s*return;/, "The frame does not change the buyer's last viewed showroom.");
  assert.match(carsPage, /createSellerBuyerShowroomPreview\(\)/);
  assert.match(carsPage, /root\?\.__slrcatView\?\.buyerPreview\?\.destroy\(\)/, "Leaving the page removes the frame.");
  assert.deepEqual([...frame.BUYER_PREVIEW_ROUTE_NAMES], ["public.showroom.catalog", "public.showroom.car-detail"]);
});
