// Membuat file huruf dan ikon yang dipakai aplikasi (A7 audit kecepatan
// 2026-12-18). Dijalankan manual, hanya saat huruf atau daftar ikon berubah:
//
//   npm install --no-save subset-font@2 @fortawesome/fontawesome-free@6.5.2
//   node scripts/fonts/build-fonts.mjs
//
// (Atau pasang kedua paket itu di folder lain dan beri tahu lewat
// FONT_TOOLS_DIR=<folder yang berisi node_modules>, supaya node_modules
// proyek tidak berubah.)
//   npm run build
//
// Yang dibuat:
// - Plus Jakarta Sans 400-800 dari .ttf ke .woff2. Semua hurufnya tetap ada,
//   hanya formatnya yang lebih ringan (63 KB jadi ~22 KB per berat).
// - Font Awesome Free 6.5.2 tanpa CDN: hanya ikon yang muncul di kode
//   (public/assets/js, kecuali dist). Berkas ikonnya disaring ke ikon itu
//   saja, CSS-nya ke aturan ikon itu saja (public/assets/css/icons.css,
//   diimpor tailwind.src.css).
// - Alamat tetap untuk semua file huruf: /assets/v-h<sidik>/fonts/...,
//   dengan <sidik> dari isi file hurufnya. Alamat ini tidak ikut berganti
//   tiap deploy seperti /assets/v-<token deploy>/, jadi browser menyimpan
//   huruf sekali dan memakainya terus (server menyimpankan setahun untuk
//   semua alamat /assets/v-*/). Sidiknya baru berganti kalau isi huruf
//   berubah.
//
// tests/fontAssets.test.mjs memeriksa ikon yang dipakai kode masih ada di
// icons.css, dan sidik di alamatnya cocok dengan isi file huruf.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const fontsDir = path.join(root, "public", "assets", "fonts");
const cssDir = path.join(root, "public", "assets", "css");
const jsDir = path.join(root, "public", "assets", "js");

export const JAKARTA_WEIGHTS = [400, 500, 600, 700, 800];
export const ICON_FONT_FILES = { solid: "fa-solid-900.subset.woff2", brands: "fa-brands-400.subset.woff2" };
export const FA_VERSION = "6.5.2";
/** Kelas gaya Font Awesome, bukan nama ikon. */
export const FA_STYLE_CLASSES = new Set(["fa-solid", "fa-brands", "fa-regular"]);
export const FONT_PATH_PATTERN = /\/assets\/v-h[0-9a-f]{8}\/fonts\//g;

export function fontFileNames() {
  return [...JAKARTA_WEIGHTS.map((w) => `plus-jakarta-sans-${w}.woff2`), ICON_FONT_FILES.solid, ICON_FONT_FILES.brands];
}

/** Sidik alamat huruf: dari nama dan isi semua file huruf, 8 huruf hex. */
export function fontToken(readFile = (name) => fs.readFileSync(path.join(fontsDir, name))) {
  const hash = crypto.createHash("sha256");
  for (const name of fontFileNames()) {
    hash.update(name).update("\0").update(readFile(name));
  }
  return `h${hash.digest("hex").slice(0, 8)}`;
}

function sourceFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === "dist" ? [] : sourceFiles(full);
    }
    return entry.name.endsWith(".js") ? [full] : [];
  });
}

/** Nama ikon (fa-xxx) yang muncul di kode aplikasi. */
export function usedIconNames(dir = jsDir) {
  const names = new Set();
  for (const file of sourceFiles(dir)) {
    for (const match of fs.readFileSync(file, "utf8").matchAll(/\bfa-[a-z0-9]+(?:-[a-z0-9]+)*\b/g)) {
      if (!FA_STYLE_CLASSES.has(match[0])) {
        names.add(match[0]);
      }
    }
  }
  return [...names].sort();
}

/** Pecah CSS jadi pernyataan tingkat atas (aturan atau at-rule utuh), tanpa komentar. */
export function topLevelStatements(source) {
  const css = String(source).replace(/\/\*[\s\S]*?\*\//g, "");
  const out = [];
  let depth = 0;
  let start = 0;
  let quote = "";
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (quote) {
      if (ch === "\\") {
        i++;
      } else if (ch === quote) {
        quote = "";
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        out.push(css.slice(start, i + 1).trim());
        start = i + 1;
      }
    } else if (ch === ";" && depth === 0) {
      out.push(css.slice(start, i + 1).trim());
      start = i + 1;
    }
  }
  return out.filter(Boolean);
}

const ICON_SELECTOR = /^\.(fa-[a-z0-9-]+):{1,2}before$/;

/** Aturan ikon (.fa-xxx:before{content:"\fxxx"}) per nama, dari CSS Font Awesome. */
export function iconCodepoints(css) {
  const map = new Map();
  for (const statement of topLevelStatements(css)) {
    const open = statement.indexOf("{");
    if (open < 0 || statement.startsWith("@")) {
      continue;
    }
    const content = /content:\s*"\\([0-9a-f]+)"/i.exec(statement.slice(open));
    if (!content) {
      continue;
    }
    for (const selector of statement.slice(0, open).split(",")) {
      const match = ICON_SELECTOR.exec(selector.trim());
      if (match) {
        map.set(match[1], parseInt(content[1], 16));
      }
    }
  }
  return map;
}

/**
 * CSS Font Awesome yang hanya berisi ikon `used`. Aturan dasar (.fa-solid,
 * .fa-brands, variabel, animasi) tetap utuh; @font-face hanya Solid 900 dan
 * Brands 400, menunjuk file hasil saring di alamat tetap.
 */
export function iconSubsetCss(css, used, fontBase) {
  const keep = new Set(used);
  const parts = [];
  for (const statement of topLevelStatements(css)) {
    if (statement.startsWith("@charset")) {
      continue;
    }
    if (statement.startsWith("@font-face")) {
      const family = /font-family:\s*"([^"]+)"/.exec(statement)?.[1];
      const weight = /font-weight:\s*(\d+)/.exec(statement)?.[1];
      if (family === "Font Awesome 6 Free" && weight === "900") {
        parts.push(fontFace(family, 900, `${fontBase}${ICON_FONT_FILES.solid}`));
      } else if (family === "Font Awesome 6 Brands") {
        parts.push(fontFace(family, 400, `${fontBase}${ICON_FONT_FILES.brands}`));
      }
      continue;
    }
    const open = statement.indexOf("{");
    if (open < 0 || statement.startsWith("@")) {
      parts.push(statement);
      continue;
    }
    const selectors = statement.slice(0, open).split(",").map((s) => s.trim());
    const kept = selectors.filter((selector) => {
      const match = ICON_SELECTOR.exec(selector);
      return !match || keep.has(match[1]);
    });
    if (kept.length) {
      parts.push(`${kept.join(",")}${statement.slice(open)}`);
    }
  }
  return parts.join("\n");
}

function fontFace(family, weight, url) {
  return `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:block;src:url("${url}") format("woff2")}`;
}

/** Ganti alamat huruf lama (relatif ../fonts/*.ttf atau sidik lama) di tailwind.src.css. */
export function rewriteJakartaSources(css, fontBase) {
  return css.replace(
    /url\("(?:\.\.\/fonts\/|\/assets\/v-[^/"]+\/fonts\/)plus-jakarta-sans-(\d+)\.(?:ttf|woff2)"\) format\("(?:truetype|woff2)"\)/g,
    (_, weight) => `url("${fontBase}plus-jakarta-sans-${weight}.woff2") format("woff2")`,
  );
}

const PRELOAD_START = "<!-- huruf:mulai -->";
const PRELOAD_END = "<!-- huruf:selesai -->";
/** Huruf yang diunduh bersama kode utama, bukan menunggu halaman tampil. */
export const PRELOADED_FONTS = ["plus-jakarta-sans-400.woff2", "plus-jakarta-sans-700.woff2", ICON_FONT_FILES.solid];

export function preloadBlock(fontBase, indent = "    ", eol = "\n") {
  const links = PRELOADED_FONTS.map((name) => `${indent}<link rel="preload" href="${fontBase}${name}" as="font" type="font/woff2" crossorigin>`);
  return [PRELOAD_START, ...links, `${indent}${PRELOAD_END}`].join(eol);
}

export function rewritePreloads(html, fontBase) {
  const start = html.indexOf(PRELOAD_START);
  const end = html.indexOf(PRELOAD_END);
  if (start < 0 || end < start) {
    throw new Error("Penanda <!-- huruf:mulai --> / <!-- huruf:selesai --> tidak ada.");
  }
  const lineStart = html.lastIndexOf("\n", start) + 1;
  const indent = html.slice(lineStart, start);
  const eol = html.includes("\r\n") ? "\r\n" : "\n";
  return html.slice(0, start) + preloadBlock(fontBase, indent, eol) + html.slice(end + PRELOAD_END.length);
}

async function main() {
  const toolsDir = process.env.FONT_TOOLS_DIR ? path.resolve(process.env.FONT_TOOLS_DIR) : root;
  const require = createRequire(path.join(toolsDir, "package.json"));
  let subsetFont;
  let fontverter;
  let faDir;
  try {
    subsetFont = require("subset-font");
    fontverter = require("fontverter");
    faDir = path.dirname(require.resolve("@fortawesome/fontawesome-free/package.json"));
  } catch {
    console.error("build-fonts: jalankan dulu `npm install --no-save subset-font@2 @fortawesome/fontawesome-free@6.5.2`.");
    process.exit(1);
  }
  const faVersion = JSON.parse(fs.readFileSync(path.join(faDir, "package.json"), "utf8")).version;
  if (faVersion !== FA_VERSION) {
    console.error(`build-fonts: Font Awesome ${faVersion} terpasang, yang dipakai aplikasi ${FA_VERSION}.`);
    process.exit(1);
  }

  for (const weight of JAKARTA_WEIGHTS) {
    const ttf = fs.readFileSync(path.join(fontsDir, `plus-jakarta-sans-${weight}.ttf`));
    fs.writeFileSync(path.join(fontsDir, `plus-jakarta-sans-${weight}.woff2`), await fontverter.convert(ttf, "woff2"));
  }

  const faCss = fs.readFileSync(path.join(faDir, "css", "all.min.css"), "utf8");
  const codepoints = iconCodepoints(faCss);
  const used = usedIconNames();
  const missing = used.filter((name) => !codepoints.has(name));
  if (missing.length) {
    console.error(`build-fonts: ikon ini tidak ada di Font Awesome ${FA_VERSION}: ${missing.join(", ")}`);
    process.exit(1);
  }
  const text = used.map((name) => String.fromCodePoint(codepoints.get(name))).join("");
  for (const [style, file] of [["solid", "fa-solid-900.woff2"], ["brands", "fa-brands-400.woff2"]]) {
    const source = fs.readFileSync(path.join(faDir, "webfonts", file));
    fs.writeFileSync(path.join(fontsDir, ICON_FONT_FILES[style]), await subsetFont(source, text, { targetFormat: "woff2" }));
  }

  const fontBase = `/assets/v-${fontToken()}/fonts/`;
  const license = fs.readFileSync(path.join(faDir, "css", "all.min.css"), "utf8").match(/^\/\*![\s\S]*?\*\//)?.[0] ?? "";
  const header = [
    license,
    "/* Hanya ikon yang dipakai aplikasi. Dibuat scripts/fonts/build-fonts.mjs; jangan diubah tangan. */",
  ].filter(Boolean).join("\n");
  fs.writeFileSync(path.join(cssDir, "icons.css"), `${header}\n${iconSubsetCss(faCss, used, fontBase)}\n`);

  const tailwindSrc = path.join(cssDir, "tailwind.src.css");
  fs.writeFileSync(tailwindSrc, rewriteJakartaSources(fs.readFileSync(tailwindSrc, "utf8"), fontBase));
  for (const page of ["index.html", "app.html"]) {
    const file = path.join(root, "public", page);
    fs.writeFileSync(file, rewritePreloads(fs.readFileSync(file, "utf8"), fontBase));
  }

  const sizes = fontFileNames().map((name) => `${name} ${(fs.statSync(path.join(fontsDir, name)).size / 1024).toFixed(1)} KB`);
  console.log(`build-fonts: ${used.length} ikon, alamat huruf ${fontBase}`);
  sizes.forEach((line) => console.log(`  ${line}`));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
