import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

// Notifikasi WA (tugas 084, 2026-12-28): pengaturan per kejadian diatur
// pemilik showroom di halaman WA Gateway; daftar kejadian dari server.

test("the settings and history call the endpoints the server registers", async () => {
  const resource = await read("../public/assets/js/resources/showroomsResource.js");
  const api = await read("../app/Modules/Showrooms/Routes/api.php");
  for (const [method, path, action] of [
    ["get", "/mine/wa-gateway/notifications", "notifications"],
    ["put", "/mine/wa-gateway/notifications", "updateNotifications"],
    ["get", "/mine/wa-gateway/messages", "messages"],
  ]) {
    assert.ok(api.includes(`$router->${method}('/{id}${path}', [ShowroomWaGatewayController::class, '${action}']);`), `${method} ${path} on the server`);
    assert.ok(resource.includes(`apiClient.${method}(\`/showrooms/\${encodeURIComponent(showroomId)}${path}\``), `${method} ${path} in the resource`);
  }
  assert.match(resource, /\{ settings \}, options\);/);
});

test("the event list is drawn from the server, not hard-coded in the page", async () => {
  const component = await read("../public/assets/js/modules/seller/components/waNotificationSettings.js");
  assert.match(component, /const events = state\.data\?\.events \?\? \[\];/);
  assert.doesNotMatch(component, /booking_fee_paid|application_approved/, "event keys live in WaNotificationCatalog only");
  assert.match(component, /label\.append\(input, mark, textNode\("span", "", recipient\.label\)\);/);
  assert.match(component, /reset\.setAttribute\("aria-label", "Pakai teks awal"\);/);
  assert.match(component, /insertPlaceholder\(area, `\{\$\{insert\.value\}\}`\);/, "placeholders come from the event's own list");
  assert.match(component, /bold\.addEventListener\("click", \(\) => makeBold\(area\)\);/);
  assert.match(component, /\.slrwa-modal \{\s+--slrs-c:/, "the modal renders outside .slrs, so it carries the page colours itself");
  assert.match(component, /"Teks dikosongkan, jadi teks awal yang dikirim\."/, "an emptied text tells the owner the default is sent");
  assert.doesNotMatch(component, /slrwa-bubble|renderMessage/, "the owner chose no message preview (2026-12-29): the text box shows the text as sent");
});

test("rows stay compact; recipients and texts are edited in a modal that saves at once", async () => {
  const component = await read("../public/assets/js/modules/seller/components/waNotificationSettings.js");
  assert.match(component, /open\.addEventListener\("click", \(\) => openEventModal\(event, \{ enabling: false/);
  assert.match(component, /if \(checked && draft\.recipients\.size === 0\) \{\s+openEventModal\(event, \{ enabling: true/, "switching on without a recipient asks for one");
  assert.match(component, /const saved = await save\(\{ key: event\.key, draft: copy \}\);/, "the modal saves straight to the server");
  assert.match(component, /footerNode: actions,\s+hideClose: true,/, "Batal and Simpan sit in the modal footer, outside the scrolling body");
  assert.doesNotMatch(component, /addEventListener\("keydown"/, "modals close only through their own buttons");
  assert.match(component, /const table = node\("table", "slrwa_notif_table", "slrwa-table"\);/, "the list is one simple table (owner request 2026-12-29)");
});

test("an active event needs a recipient before saving, and same-number sending is warned about", async () => {
  const component = await read("../public/assets/js/modules/seller/components/waNotificationSettings.js");
  assert.match(component, /return draft\.is_enabled && draft\.recipients\.size === 0;/);
  assert.match(component, /gateway\?\.phone && gateway\.phone === showroomPhone/);
  assert.match(component, /HP tidak berbunyi/);
});

test("the settings are built once per showroom so polling never redraws what the owner is typing", async () => {
  const page = await read("../public/assets/js/modules/seller/pages/waGatewayPage.js");
  assert.match(page, /if \(!state\.extras && state\.showroomId\) \{/);
  assert.match(page, /if \(frame\.extrasSlot\.firstChild !== extras\.wrap\) \{/);
  assert.match(page, /frame\.statusSlot\.replaceChildren\(\.\.\.parts\);/);
  assert.match(page, /extras: null, tab: "notif", summary: \{ active: null, total: null, last: undefined \} \}\);/, "a different showroom gets fresh settings");
  assert.match(page, /state\.tab = key === "history" \? "history" : "notif";/, "switching tabs only hides panels, so unsaved edits stay");
});

test("the server sends only after the request and hooks every event the catalog lists", async () => {
  const catalog = await read("../app/Modules/Showrooms/Support/WaNotificationCatalog.php");
  const notifier = await read("../app/Modules/Showrooms/Services/ShowroomWaNotifier.php");
  const notifications = await read("../app/Modules/Notifications/Services/NotificationService.php");
  const approvals = await read("../app/Modules/Affiliate/Services/AffiliateApplicationService.php");
  const keys = [...catalog.matchAll(/'key' => '([a-z_.]+)'/g)].map((match) => match[1]);
  assert.equal(keys.length, 12);
  for (const key of keys.filter((item) => item.startsWith("transaction."))) {
    assert.ok(notifications.includes(`'${key}'`), `${key} is queued from NotificationService`);
    assert.ok(notifier.includes(`'${key}' =>`), `${key} is re-checked before sending`);
  }
  assert.match(notifications, /\$this->waNotifier->applicationSubmitted\(/);
  assert.match(notifications, /\$this->waNotifier->commissionAccrued\(/);
  assert.match(notifications, /\$this->waNotifier->settlementPaid\(/);
  assert.match(approvals, /\$this->waNotifier\?->applicationApproved\(/);
  // Visit Dealer: jadwal baru/diubah dan pelanggan datang.
  for (const key of keys.filter((item) => item.startsWith("visit."))) {
    assert.ok(notifications.includes(`dealerVisit('${key}'`), `${key} is queued from NotificationService`);
  }
  assert.match(notifier, /\$this->queue->defer\(/);
});
