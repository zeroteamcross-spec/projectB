import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { formatWaPhone, planAllowsWaGateway, waGatewayText } from "../public/assets/js/utils/planWaGateway.js";
import { SELLER_WA_GATEWAY_KEY, SELLER_WA_GATEWAY_ROUTE, canHideMenu } from "../public/assets/js/modules/seller/state/sellerMenuLabels.js";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

// WA Gateway (2026-12-28): setiap showroom menyambungkan nomor WhatsApp-nya
// sendiri lewat QR WAHA, hanya pemilik, hanya paket yang dicentang.

test("a plan has WA Gateway only when it is ticked", () => {
  assert.equal(planAllowsWaGateway(undefined), false);
  assert.equal(planAllowsWaGateway({ name: "Lama" }), false, "plans saved before the feature are not included");
  assert.equal(planAllowsWaGateway({ allows_wa_gateway: false }), false);
  assert.equal(planAllowsWaGateway({ allows_wa_gateway: true }), true);
  assert.equal(waGatewayText(true), "Termasuk");
  assert.equal(waGatewayText(false), "Tidak termasuk");
});

test("the connected number reads like an Indonesian phone number", () => {
  assert.equal(formatWaPhone("6281234567890"), "0812-3456-7890");
  assert.equal(formatWaPhone("628111222333"), "0811-1222-333");
  assert.equal(formatWaPhone("14155550123"), "+14155550123");
  assert.equal(formatWaPhone(null), "");
});

test("the WA Gateway menu sits after Master Menu in Showroom Management, for owners only", async () => {
  const sidebar = await read("../public/assets/js/layout/sidebar.js");
  assert.equal(SELLER_WA_GATEWAY_KEY, "seller.wa_gateway");
  assert.equal(SELLER_WA_GATEWAY_ROUTE, "/seller/wa-gateway");
  assert.match(sidebar, /if \(normalizedRole === "seller" && role === "seller"\) \{\s*return withWaGatewayItem\(withMasterMenuItem\(tree\)\);/);
  assert.match(sidebar, /\{ key: SELLER_WA_GATEWAY_KEY, href: SELLER_WA_GATEWAY_ROUTE, label: "WA Gateway", icon: "whatsapp", children: \[\] \}/);
  assert.match(sidebar, /const after = children\.findIndex\(\(child\) => child\.key === SELLER_MASTER_MENU_KEY/);
  assert.equal(canHideMenu({ key: SELLER_WA_GATEWAY_KEY, children: [] }), true, "owners can rename or hide it in Master Menu");

  const routes = await read("../public/assets/js/modules/seller/routes.js");
  assert.match(routes, /name: "seller\.wa-gateway",\s*path: "\/seller\/wa-gateway",\s*shell: "app",\s*role: "seller",\s*ownerOnly: true,\s*page: SellerWaGatewayPage,/);
});

test("the page calls the same four endpoints the server registers", async () => {
  const resource = await read("../public/assets/js/resources/showroomsResource.js");
  const api = await read("../app/Modules/Showrooms/Routes/api.php");
  for (const [method, path, action] of [
    ["get", "/mine/wa-gateway", "show"],
    ["post", "/mine/wa-gateway/connect", "connect"],
    ["get", "/mine/wa-gateway/qr", "qr"],
    ["delete", "/mine/wa-gateway", "disconnect"],
  ]) {
    assert.ok(api.includes(`$router->${method}('/{id}${path}', [ShowroomWaGatewayController::class, '${action}']);`), `${method} ${path} on the server`);
    assert.ok(resource.includes(`apiClient.${method}(\`/showrooms/\${encodeURIComponent(showroomId)}${path}\``), `${method} ${path} in the resource`);
  }
});

test("Master Harga has a 'Termasuk WA Gateway' tick that is saved with the plan", async () => {
  const form = await read("../public/assets/js/modules/admin/components/adminMasterPricingForm.js");
  const service = await read("../public/assets/js/modules/admin/services/adminMasterService.js");
  const card = await read("../public/assets/js/modules/admin/components/adminMasterPricingCard.js");
  assert.match(form, /input\.name = "allows_wa_gateway";/);
  assert.match(form, /label\.append\(input, document\.createTextNode\("Termasuk WA Gateway"\)\);/);
  assert.match(form, /allows_wa_gateway: formData\.get\("allows_wa_gateway"\) === "on",/);
  assert.match(form, /marketingLimit\.wrap, customDomain, waGateway, addons\)/);
  assert.match(service, /allows_wa_gateway: planAllowsWaGateway\(plan\),/);
  assert.match(card, /limitBox\("whatsapp", "WA Gateway", waGatewayText\(planAllowsWaGateway\(plan\)\)\)/);
});

test("the page polls the QR, stops when it expires and never shows the WAHA key", async () => {
  const page = await read("../public/assets/js/modules/seller/pages/waGatewayPage.js");
  assert.match(page, /const POLL_MS = 4000;/);
  assert.match(page, /const QR_WINDOW_MS = 3 \* 60 \* 1000;/);
  assert.match(page, /goBilling: \(\) => currentContext\?\.router\?\.navigate\("\/seller\/billing"\)/);
  assert.doesNotMatch(page, /X-Api-Key|WAHA_API_KEY|127\.0\.0\.1/);
});
