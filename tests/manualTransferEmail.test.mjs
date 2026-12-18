import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  addonManualTransferKey, requestManualTransferEmailOnce, subscriptionManualTransferKey,
} from "../public/assets/js/utils/manualTransferEmail.js";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

const showroom = {
  id: 100,
  selected_plan_name: "Basic",
  selected_plan_price: 500000,
  selected_plan_selected_at: "2026-12-01 09:00:00",
  subscription_payment_status: "unpaid",
  subscription_next_due_at: null,
  subscription_bill: { total_amount: 600000 },
};

test("a plan bill to be paid has a manual transfer key; nothing to pay has none", () => {
  const key = subscriptionManualTransferKey(showroom);
  assert.ok(key.includes("600000"), "The key follows the bill total shown on screen.");
  assert.equal(subscriptionManualTransferKey({ ...showroom, selected_plan_name: null }), "");
  assert.equal(subscriptionManualTransferKey({ ...showroom, subscription_payment_status: "pending_verification" }), "");
  assert.equal(subscriptionManualTransferKey({ ...showroom, subscription_payment_status: "paid", subscription_is_due: false }), "");
  assert.ok(subscriptionManualTransferKey({ ...showroom, subscription_payment_status: "paid", subscription_is_due: true }));
  assert.notEqual(
    subscriptionManualTransferKey({ ...showroom, subscription_payment_status: "rejected", subscription_rejected_at: "2026-12-18 08:00:00" }),
    key,
    "After a rejection the bill is paid again, so it gets a new key.",
  );
});

test("an add-on option has a key only when it costs something", () => {
  assert.ok(addonManualTransferKey(100, { id: "l20", pay_amount: 700000, pay_months: 7 }));
  assert.notEqual(addonManualTransferKey(100, { id: "l20", pay_amount: 700000 }), addonManualTransferKey(100, { id: "l5", pay_amount: 350000 }));
  assert.equal(addonManualTransferKey(100, { id: "free", pay_amount: 0 }), "");
  assert.equal(addonManualTransferKey(100, null), "");
});

test("the instructions are requested once per key, and a failure stays quiet", async () => {
  let calls = 0;
  const send = () => {
    calls += 1;
    return Promise.reject(new Error("offline"));
  };
  assert.equal(requestManualTransferEmailOnce("uji|1", send), true);
  assert.equal(requestManualTransferEmailOnce("uji|1", send), false, "Switching back to manual transfer does not ask again.");
  assert.equal(requestManualTransferEmailOnce("", send), false, "No key, nothing to send.");
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(calls, 1);
});

test("the three places that show the transfer account ask for the email", async () => {
  const billing = await read("../public/assets/js/modules/seller/pages/billingPage.js");
  assert.match(billing, /requestManualTransferEmailOnce\(subscriptionManualTransferKey\(showroom\)/);
  assert.match(billing, /sendSubscriptionManualInstructionsFor\(showroomId\)/);

  const register = await read("../public/assets/js/modules/public/pages/showroomRegisterPage.js");
  assert.match(register, /requestManualTransferEmailOnce\(subscriptionManualTransferKey\(confirmedShowroom\(state\)\), \(\) => showroomsResource\.sendSubscriptionManualInstructions\(\)\)/);

  const addons = await read("../public/assets/js/modules/seller/components/billingAddons.js");
  assert.match(addons, /addonManualTransferKey\(state\.overview\?\.showroom_id, found\?\.option\)/);
  assert.match(addons, /showroomsResource\.sendAddonManualInstructions\(optionId\)/);

  const resource = await read("../public/assets/js/resources/showroomsResource.js");
  for (const path of ["/showrooms/me/subscription/manual/instructions", "/mine/subscription/manual/instructions", "/showrooms/me/addons/payments/manual/instructions"]) {
    assert.ok(resource.includes(path), `Resource calls ${path}`);
  }
});
