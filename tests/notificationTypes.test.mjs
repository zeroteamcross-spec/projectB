import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

// NotificationService::create() menolak type yang tidak ada di TYPES. Di
// dalam transaksi DB penolakan itu membatalkan seluruh langkah (mis.
// pelunasan tidak tercatat), jadi setiap type yang dipakai wajib terdaftar.
test("every notification type the service sends is in its allowed list", async () => {
  const source = await readFile(new URL("../app/Modules/Notifications/Services/NotificationService.php", import.meta.url), "utf8");
  const allowed = new Set([...source.match(/private const TYPES = \[([\s\S]*?)\];/)[1].matchAll(/'([a-z_]+)'/g)].map((match) => match[1]));
  const used = new Set([
    ...[...source.matchAll(/'type' => '([a-z_]+)'/g)].map((match) => match[1]),
    ...[...source.matchAll(/notifyTransactionStage\(\$[a-zA-Z]+, '([a-z_]+)'/g)].map((match) => match[1]),
  ]);
  assert.ok(used.size >= 18, `found ${used.size} types`);
  const missing = [...used].filter((type) => !allowed.has(type));
  assert.deepEqual(missing, []);
});
