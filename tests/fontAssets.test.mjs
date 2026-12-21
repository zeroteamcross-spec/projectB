import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  FONT_PATH_PATTERN,
  PRELOADED_FONTS,
  fontFileNames,
  fontToken,
  iconCodepoints,
  iconSubsetCss,
  rewriteJakartaSources,
  rewritePreloads,
  topLevelStatements,
  usedIconNames,
} from "../scripts/fonts/build-fonts.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");
const pages = ["public/index.html", "public/app.html"];

test("every icon used in the code is in icons.css", () => {
  const available = iconCodepoints(read("public/assets/css/icons.css"));
  const missing = usedIconNames().filter((name) => !available.has(name));
  assert.deepEqual(missing, [], "jalankan scripts/fonts/build-fonts.mjs lagi sesudah menambah ikon");
});

test("font addresses carry the fingerprint of the current font files", () => {
  const expected = `/assets/v-${fontToken()}/fonts/`;
  for (const file of ["public/assets/css/icons.css", "public/assets/css/tailwind.src.css", ...pages]) {
    const found = [...read(file).matchAll(FONT_PATH_PATTERN)].map((m) => m[0]);
    assert.ok(found.length > 0, `${file} tidak menunjuk file huruf`);
    assert.deepEqual([...new Set(found)], [expected], `${file}: jalankan scripts/fonts/build-fonts.mjs lagi`);
  }
  for (const name of fontFileNames()) {
    assert.ok(fs.existsSync(path.join(root, "public/assets/fonts", name)), `${name} tidak ada`);
  }
});

test("fonts load from this server only, not from a CDN or Google Fonts", () => {
  for (const file of [...pages, "public/assets/css/tailwind.src.css", "public/assets/js/modules/public/pages/carlynkLanding/pricingCard.js"]) {
    const text = read(file);
    assert.doesNotMatch(text, /cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/, file);
  }
  assert.doesNotMatch(read("public/assets/css/tailwind.src.css"), /\.ttf"/);
  for (const page of pages) {
    const html = read(page);
    for (const name of PRELOADED_FONTS) {
      assert.match(html, new RegExp(`<link rel="preload" href="/assets/v-h[0-9a-f]{8}/fonts/${name.replace(/\./g, "\\.")}" as="font" type="font/woff2" crossorigin>`), `${page}: ${name}`);
    }
  }
});

test("icon CSS keeps base rules and only the icons asked for", () => {
  const css = `/*! lisensi, dengan koma */
:root{--fa-font-solid:normal 900 1em/1 "Font Awesome 6 Free"}
.fa-solid,.fas{font-weight:900}
.fa-spin{animation-name:fa-spin}
@keyframes fa-spin{0%{transform:rotate(0)}to{transform:rotate(1turn)}}
.fa-xmark:before,.fa-close:before{content:"\\f00d"}
.fa-car:before{content:"\\f1b9"}
@font-face{font-family:"Font Awesome 6 Free";font-style:normal;font-weight:900;font-display:block;src:url(../webfonts/fa-solid-900.woff2) format("woff2")}
@font-face{font-family:"Font Awesome 6 Free";font-style:normal;font-weight:400;font-display:block;src:url(../webfonts/fa-regular-400.woff2) format("woff2")}
@font-face{font-family:"FontAwesome";font-display:block;src:url(../webfonts/fa-solid-900.woff2) format("woff2")}`;
  assert.equal(topLevelStatements(css).length, 9);
  assert.deepEqual([...iconCodepoints(css)], [["fa-xmark", 0xf00d], ["fa-close", 0xf00d], ["fa-car", 0xf1b9]]);

  const out = iconSubsetCss(css, ["fa-xmark"], "/assets/v-h00000000/fonts/");
  assert.match(out, /\.fa-xmark:before\{content:"\\f00d"\}/);
  assert.doesNotMatch(out, /fa-close|fa-car:/);
  assert.match(out, /\.fa-solid,\.fas\{font-weight:900\}/);
  assert.match(out, /@keyframes fa-spin/);
  assert.match(out, /:root\{--fa-font-solid/);
  const faces = out.match(/@font-face\{[^}]*\}/g);
  assert.deepEqual(faces, ['@font-face{font-family:"Font Awesome 6 Free";font-style:normal;font-weight:900;font-display:block;src:url("/assets/v-h00000000/fonts/fa-solid-900.subset.woff2") format("woff2")}']);
});

test("font sources and preload links are rewritten in place", () => {
  const css = '@font-face {\r\n  src: url("../fonts/plus-jakarta-sans-400.ttf") format("truetype");\r\n}\r\n'
    + '@font-face {\r\n  src: url("/assets/v-h11111111/fonts/plus-jakarta-sans-700.woff2") format("woff2");\r\n}\r\n';
  assert.equal(
    rewriteJakartaSources(css, "/assets/v-h22222222/fonts/"),
    '@font-face {\r\n  src: url("/assets/v-h22222222/fonts/plus-jakarta-sans-400.woff2") format("woff2");\r\n}\r\n'
      + '@font-face {\r\n  src: url("/assets/v-h22222222/fonts/plus-jakarta-sans-700.woff2") format("woff2");\r\n}\r\n',
  );

  const html = "<head>\r\n    <!-- huruf:mulai -->\r\n    <link rel=\"preload\" href=\"/old\">\r\n    <!-- huruf:selesai -->\r\n</head>";
  const out = rewritePreloads(html, "/assets/v-h33333333/fonts/");
  assert.equal(out.split("\r\n").length, 3 + PRELOADED_FONTS.length + 1);
  assert.doesNotMatch(out, /\/old/);
  assert.match(out, /^<head>\r\n    <!-- huruf:mulai -->\r\n    <link rel="preload" href="\/assets\/v-h33333333\/fonts\/plus-jakarta-sans-400\.woff2"/);
  assert.match(out, /\r\n    <!-- huruf:selesai -->\r\n<\/head>$/);
  assert.throws(() => rewritePreloads("<head></head>", "/x/"));
});
