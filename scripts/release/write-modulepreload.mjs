// Menulis daftar file kode yang langsung diimpor kode utama (app.js),
// beserta file yang mereka impor langsung, ke
// public/assets/dist/js/modulepreload.json. public/index.php mengubahnya
// menjadi <link rel="modulepreload"> supaya peramban mengunduh semuanya
// bersamaan dengan app.js, bukan menunggu app.js selesai dibaca (A3 audit
// kecepatan 2026-12-18). Dijalankan oleh `npm run build:js` sesudah esbuild.
//
// Hanya impor statis di awal berkas yang dibaca. Impor dinamis
// (import("./chunks/...")) sengaja tidak ikut: itu kode halaman yang baru
// diunduh saat dibuka.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const distJs = path.join(root, "public", "assets", "dist", "js");
const entry = path.join(distJs, "app.js");
const output = path.join(distJs, "modulepreload.json");

const LEADING_IMPORT = /^\s*import\s*(?:[^"'();]*?\bfrom\s*)?["']([^"']+)["']\s*;?/;

export function leadingStaticImports(source) {
  const found = [];
  let rest = source.replace(/^(?:\s*\/\/[^\n]*\n|\s*\/\*[\s\S]*?\*\/)*/, "");
  for (;;) {
    const match = LEADING_IMPORT.exec(rest);
    if (!match) {
      return found;
    }
    found.push(match[1]);
    rest = rest.slice(match[0].length);
  }
}

export function collectStaticChunks(entryFile, readFile = (file) => fs.readFileSync(file, "utf8")) {
  const base = path.dirname(entryFile);
  const seen = new Set();
  const queue = [entryFile];

  while (queue.length) {
    const file = queue.shift();
    for (const specifier of leadingStaticImports(readFile(file))) {
      if (!specifier.startsWith(".")) {
        continue;
      }
      const target = path.resolve(path.dirname(file), specifier);
      const relative = path.relative(base, target).split(path.sep).join("/");
      if (!/^chunks\/[A-Za-z0-9_.-]+\.js$/.test(relative) || seen.has(relative)) {
        continue;
      }
      seen.add(relative);
      queue.push(target);
    }
  }

  return [...seen];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!fs.existsSync(entry)) {
    console.error(`write-modulepreload: ${path.relative(root, entry)} tidak ada; jalankan esbuild dulu.`);
    process.exit(1);
  }
  const chunks = collectStaticChunks(entry);
  if (!chunks.length) {
    console.error("write-modulepreload: app.js tidak mengimpor file kode lain; periksa hasil build.");
    process.exit(1);
  }
  fs.writeFileSync(output, `${JSON.stringify(chunks, null, 2)}\n`);
  console.log(`write-modulepreload: ${chunks.length} file kode ditulis ke ${path.relative(root, output)}`);
}
