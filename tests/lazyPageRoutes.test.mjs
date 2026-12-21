import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

// A3 audit kecepatan 2026-12-18: setiap halaman yang diunduh terpisah harus
// menunjuk file yang ada dan nama halaman yang benar-benar diekspor file itu.
// Salah satu saja keliru, halaman itu baru gagal di peramban pengunjung.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const js = path.join(root, "public", "assets", "js");
const read = (file) => readFile(file, "utf8");

const LAZY_MODULES = [
  "modules/public/pages/lazyPublicPages.js",
  "modules/auth/pages/lazyAuthPages.js",
];

async function lazyDefinitions(relative) {
  const file = path.join(js, relative);
  const source = await read(file);
  const found = [...source.matchAll(/export const (\w+) = lazyPage\(\(\) => import\("([^"]+)"\), "(\w+)"\);/g)];
  return found.map(([, constName, specifier, exportName]) => ({
    constName,
    exportName,
    target: path.resolve(path.dirname(file), specifier),
  }));
}

test("every split-out page points at a file that exports that page", async () => {
  let count = 0;
  for (const relative of LAZY_MODULES) {
    for (const item of await lazyDefinitions(relative)) {
      count++;
      assert.equal(item.constName, item.exportName, `${relative}: ${item.constName} should load ${item.constName}`);
      await access(item.target);
      const source = await read(item.target);
      assert.match(source, new RegExp(`export (?:async )?function ${item.exportName}\\b`), `${path.relative(root, item.target)} must export ${item.exportName}`);
    }
  }
  assert.ok(count >= 12, `expected the split-out pages to be listed, found ${count}`);
});

test("pages a buyer opens first stay in the main code", async () => {
  const routes = await read(path.join(js, "modules/public/routes.js"));
  assert.match(routes, /^import \{ PublicCatalogPage \} from "\.\/pages\/catalogPage\.js";/m);
  assert.match(routes, /^import \{ PublicCarDetailPage \} from "\.\/pages\/carDetailPage\.js";/m);
  for (const name of ["ShowroomRegisterPage", "CarlynkProdukPage", "LegalDocumentPage", "TransactionEntryPage", "TasksPage"]) {
    assert.doesNotMatch(routes, new RegExp(`from "\\./pages/${name[0].toLowerCase()}${name.slice(1)}\\.js"`), `${name} must not be imported into the main code`);
  }
});

test("routes that call a split-out page through another function name its loader", async () => {
  const sources = {
    "modules/public/routes.js": await read(path.join(js, "modules/public/routes.js")),
    "modules/auth/routes.js": await read(path.join(js, "modules/auth/routes.js")),
  };
  const lazyNames = new Set();
  for (const relative of LAZY_MODULES) {
    for (const item of await lazyDefinitions(relative)) lazyNames.add(item.constName);
  }
  for (const [file, source] of Object.entries(sources)) {
    for (const match of source.matchAll(/page: \((?:context)?\) => (\w+)\(/g)) {
      const name = match[1];
      if (!lazyNames.has(name)) continue;
      // Hanya objek rute ini sendiri, bukan rute di sebelahnya.
      const start = Math.max(source.lastIndexOf("\n  {", match.index), source.lastIndexOf("=> ({", match.index));
      const ends = [source.indexOf("\n  },", match.index), source.indexOf("\n}));", match.index)].filter((at) => at > 0);
      const block = source.slice(start, Math.min(...ends));
      assert.match(block, new RegExp(`load: ${name}\\.load`), `${file}: a route calling ${name}() must say load: ${name}.load`);
    }
  }
});

test("buyer and owner next pages are downloaded early from the pages that lead to them", async () => {
  const routes = await read(path.join(js, "modules/public/routes.js"));
  assert.match(routes, /const BUYER_NEXT_PAGES = \[TransactionEntryPage, GoogleLoginPage\];/);
  assert.match(routes, /const OWNER_NEXT_PAGES = \[ShowroomRegisterPage, RoleSpecificLoginPage\];/);
  for (const name of ["public.showroom.catalog", "public.showroom.car-detail", "public.affiliate.catalog", "public.affiliate.car-detail", "public.car-detail"]) {
    const at = routes.indexOf(`name: "${name}",`);
    const next = routes.indexOf("\n  {", at);
    assert.match(routes.slice(at, next), /prefetch: BUYER_NEXT_PAGES,/, `${name} should prefetch the buyer's next pages`);
  }
  for (const name of ["public.carlynk-landing", "public.product"]) {
    const at = routes.indexOf(`name: "${name}",`);
    const next = routes.indexOf("\n  {", at);
    assert.match(routes.slice(at, next), /prefetch: OWNER_NEXT_PAGES,/, `${name} should prefetch the owner's next pages`);
  }
});
