import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import {
  DESKTOP_SCOPE,
  MOBILE_FRAME_SCOPE,
  desktopRules,
  isMobileFrameRoute,
  mobileRules,
  scopeSelectors,
} from "../public/assets/js/layout/mobileFrame.js";

test("buyer account pages use the phone column only for buyers", () => {
  for (const path of ["/buyer", "/buyer/favorites", "/buyer/transactions/12", "/profile", "/notifications"]) {
    assert.equal(isMobileFrameRoute({ shell: "app", role: "buyer", path }), true, path);
    assert.equal(isMobileFrameRoute({ shell: "app", role: "seller", path }), false, path);
  }
  assert.equal(isMobileFrameRoute({ shell: "app", role: "buyer", path: "/seller" }), false);
  assert.equal(isMobileFrameRoute({ shell: "app", role: "buyer", path: "/affiliate" }), false);
});

test("marketing account pages use the phone column only for marketing", () => {
  for (const path of ["/affiliate", "/affiliate/ledger", "/profile", "/notifications"]) {
    assert.equal(isMobileFrameRoute({ shell: "app", role: "affiliate_admin", path }), true, path);
    assert.equal(isMobileFrameRoute({ shell: "app", role: "seller", path }), false, path);
  }
  assert.equal(isMobileFrameRoute({ shell: "app", role: "affiliate_admin", path: "/seller" }), false);
  assert.equal(isMobileFrameRoute({ shell: "app", role: "affiliate_admin", path: "/buyer" }), false);
});

test("showroom, marketing, checkout and buyer login pages use the phone column", () => {
  const names = [
    "public.showroom.catalog",
    "public.showroom.car-detail",
    "public.showroom.transaction-entry",
    "public.showroom.buyer-login",
    "public.showroom-legacy-s.catalog",
    "public.showroom-legacy-showrooms.car-detail",
    "public.affiliate.catalog",
    "public.affiliate.transaction-entry",
    "public.affiliate-legacy-af.catalog",
    "public.affiliate-legacy-a.car-detail",
    "public.example-catalog",
    "public.car-detail",
    "public.transaction-entry",
    // Pratinjau mobil admin: sama dengan halaman mobil pembeli (permintaan 23 Des 2026).
    "admin.car-preview",
    "auth.login.buyer",
    "auth.google-login.buyer",
    "auth.login.affiliate",
    "auth.google-login.affiliate",
  ];
  for (const name of names) {
    assert.equal(isMobileFrameRoute({ shell: "public", name }), true, name);
  }
});

test("landing, owner, seller and admin pages keep their own layout", () => {
  const names = [
    "public.landing-home",
    "public.product",
    "public.showroom-register",
    "public.terms-and-conditions",
    "auth.login.seller",
    "auth.google-login.seller",
    "seller.car-preview",
  ];
  for (const name of names) {
    assert.equal(isMobileFrameRoute({ shell: "public", name }), false, name);
  }
  assert.equal(isMobileFrameRoute({ shell: "public", name: null, path: "/apa-saja" }), false);
});

test("the root of a showroom custom domain is its catalog", () => {
  assert.equal(isMobileFrameRoute({ shell: "public", name: "public.landing-home", customDomainShowroom: true }), true);
  assert.equal(isMobileFrameRoute({ shell: "public", name: "public.landing-home", customDomainShowroom: false }), false);
});

test("scopeSelectors prefixes every selector, keeping commas inside brackets", () => {
  const css = `
    /* komentar { } */
    .a, .b > .c { color: red; }
    nav[aria-label="x, y"] a:is(.d, .e) { gap: 1px; }
  `;
  const out = scopeSelectors(css, ":where(html.x)");
  assert.match(out, /:where\(html\.x\) \.a, :where\(html\.x\) \.b > \.c \{ color: red; \}/);
  assert.match(out, /:where\(html\.x\) nav\[aria-label="x, y"\] a:is\(\.d, \.e\) \{ gap: 1px; \}/);
  assert.doesNotMatch(out, /komentar/);
});

test("scopeSelectors refuses nested rules", () => {
  assert.throws(() => scopeSelectors("@media (x) { .a { b: c; } }", "p"));
  assert.throws(() => scopeSelectors(".a { .b { c: d; } }", "p"));
  assert.throws(() => scopeSelectors(".a { b: c; } stray", "p"));
});

test("desktopRules switches off in the phone column; mobileRules also applies there", () => {
  assert.equal(desktopRules("(min-width: 768px)", ".a { b: c; }"), `@media (min-width: 768px) {\n${DESKTOP_SCOPE} .a { b: c; }\n}`);
  assert.equal(mobileRules("(max-width: 640px)", ".a { b: c; }"), `@media (max-width: 640px) {\n.a { b: c; }\n}\n${MOBILE_FRAME_SCOPE} .a { b: c; }`);
});

function jsFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (path.includes(join("assets", "dist"))) return [];
    return statSync(path).isDirectory() ? jsFiles(path) : path.endsWith(".js") ? [path] : [];
  });
}

test("every desktopRules/mobileRules block in the app parses", () => {
  let blocks = 0;
  for (const file of jsFiles("public/assets/js")) {
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/\$\{(desktopRules|mobileRules)\("([^"]+)", `([^`]*)`\)\}/g)) {
      blocks += 1;
      assert.doesNotThrow(() => scopeSelectors(match[3], "p"), `${file} ${match[2]}`);
    }
  }
  assert.ok(blocks >= 15, `found ${blocks} blocks`);
});

test("the built Tailwind CSS keeps every min-width rule out of the phone column", () => {
  const css = readFileSync("public/assets/css/tailwind.css", "utf8");
  let checked = 0;
  // 521px: aturan kolom HP sendiri (tailwind.src.css), bukan kelas sm:/md:/lg:.
  for (const match of css.matchAll(/@media \(min-width:\s*(?!521px)\d+px\)\s*\{/g)) {
    let depth = 1;
    let index = match.index + match[0].length;
    let selector = "";
    for (; index < css.length && depth > 0; index += 1) {
      const char = css[index];
      if (char === "{") {
        if (depth === 1) {
          assert.ok(selector.trim().startsWith(":where(html:not(.pb-mobile-frame))"), selector.trim().slice(0, 80));
          checked += 1;
        }
        depth += 1;
        selector = "";
      } else if (char === "}") {
        depth -= 1;
        selector = "";
      } else if (depth === 1) {
        selector += char;
      }
    }
  }
  assert.ok(checked > 100, `checked ${checked} rules`);
});
