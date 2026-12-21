import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { sellerRoutes } from "../public/assets/js/modules/seller/routes.js";
import { preloadPlans } from "../public/assets/js/preload/preloadPlans.js";

// A1 audit kecepatan 2026-12-18: router menunggu hanya data awal yang
// disebut rute di preload.snapshot. Halaman yang membaca data awal lain
// akan melihat data kosong saat dibuka langsung, jadi daftar di setiap rute
// seller harus mencakup semua yang dibaca kode halamannya.

const JS_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/assets/js");
const ROUTES_FILE = path.join(JS_ROOT, "modules/seller/routes.js");
const SNAPSHOT_READS = [
  /sellerState\.snapshot\(\s*["'`](\w+)["'`]/g,
  /\.get\(\s*["'`]snapshot\.seller\.(\w+)/g,
];

function importedFiles(file, source) {
  const found = [];
  const patterns = [/\bfrom\s+["'](\.{1,2}\/[^"']+)["']/g, /\bimport\(\s*["'](\.{1,2}\/[^"']+)["']\s*\)/g];
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      found.push(path.resolve(path.dirname(file), match[1]));
    }
  }
  return found;
}

function snapshotKeysReadFrom(entryFile) {
  const keys = new Set();
  const seen = new Set();
  const queue = [entryFile];

  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file) || !fs.existsSync(file)) {
      continue;
    }
    seen.add(file);
    const source = fs.readFileSync(file, "utf8");
    for (const pattern of SNAPSHOT_READS) {
      for (const match of source.matchAll(pattern)) {
        keys.add(match[1]);
      }
    }
    queue.push(...importedFiles(file, source));
  }

  return keys;
}

function pageFilesByRoute() {
  const source = fs.readFileSync(ROUTES_FILE, "utf8").replace(/\r\n/g, "\n");
  const fileOf = new Map();
  for (const match of source.matchAll(/import\s*\{([^}]+)\}\s*from\s*"([^"]+)"/g)) {
    for (const name of match[1].split(",").map((part) => part.trim()).filter(Boolean)) {
      fileOf.set(name, path.resolve(path.dirname(ROUTES_FILE), match[2]));
    }
  }

  const result = new Map();
  const blocks = source.split(/\n    name: "/).slice(1);
  for (const block of blocks) {
    const name = block.slice(0, block.indexOf('"'));
    const page = block.match(/\n    page: (?:\([^)]*\)\s*=>\s*)?([A-Z]\w+)/);
    result.set(name, page ? fileOf.get(page[1]) : null);
  }
  return result;
}

test("every seller route lists the boot data its page reads", () => {
  const pages = pageFilesByRoute();
  const planKeys = new Set(preloadPlans.seller.bootSnapshot.map((item) => item.key));
  const backgroundKeys = new Set(preloadPlans.seller.bootSnapshot.filter((item) => item.background).map((item) => item.key));

  assert.ok(sellerRoutes.length > 0);
  for (const route of sellerRoutes) {
    const declared = route.preload?.snapshot;
    assert.ok(Array.isArray(declared), `${route.name} must declare preload.snapshot`);

    const pageFile = pages.get(route.name);
    assert.ok(pageFile && fs.existsSync(pageFile), `${route.name}: page file not found`);

    for (const key of snapshotKeysReadFrom(pageFile)) {
      if (backgroundKeys.has(key)) {
        continue;
      }
      assert.ok(
        declared.includes(key),
        `${route.name} reads snapshot.seller.${key} but does not list it in preload.snapshot`,
      );
    }

    for (const key of declared) {
      assert.ok(planKeys.has(key), `${route.name} lists "${key}", which is not in the seller boot plan`);
    }
  }
});

test("the seller sidebar menu loads in the background, never blocking a page", () => {
  const sidebar = preloadPlans.seller.bootSnapshot.find((item) => item.key === "masterSidebar");
  assert.equal(sidebar?.background, true);
  for (const route of sellerRoutes) {
    assert.ok(!route.preload.snapshot.includes("masterSidebar"), `${route.name} should not wait for the sidebar menu`);
  }
});
