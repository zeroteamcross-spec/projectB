import assert from "node:assert/strict";
import test from "node:test";
import { formatThousands, numericInputValue, rawNumericValue } from "../public/assets/js/ui/primitives/numericInput.js";

test("kolom angka menampilkan titik ribuan, pembacaan tetap angka utuh", () => {
  assert.equal(formatThousands("1500000"), "1.500.000");
  assert.equal(formatThousands("999"), "999");
  assert.equal(formatThousands(""), "");
  assert.equal(rawNumericValue("1.500.000"), "1500000");
  assert.equal(numericInputValue({ value: "300.000.000" }), "300000000");
  assert.equal(numericInputValue(null), "");
});

test("kolom persen memakai koma desimal; titik yang diketik dianggap koma", async () => {
  const { enablePercentInput, percentInputValue } = await import("../public/assets/js/ui/primitives/numericInput.js");
  const listeners = {};
  const input = {
    value: "12.5",
    dataset: {},
    validity: "",
    selectionStart: null,
    addEventListener: (type, fn) => { listeners[type] = fn; },
    removeAttribute: () => {},
    setCustomValidity(message) { this.validity = message; },
  };
  globalThis.document ??= { activeElement: null };

  enablePercentInput(input);
  assert.equal(input.type, "text");
  assert.equal(input.inputMode, "decimal");
  assert.equal(input.value, "12,5", "A stored 12.5 shows as 12,5.");
  assert.equal(percentInputValue(input), 12.5);
  assert.equal(input.maxLength, 6, "100,00 at most.");

  for (const [typed, shown] of [["7.25", "7,25"], ["10,555", "10,55"], ["1a,2,3", "1,23"], ["05", "5"], ["", ""]]) {
    input.value = typed;
    listeners.input();
    assert.equal(input.value, shown, typed);
  }
  input.value = "150";
  listeners.input();
  assert.equal(input.validity, "Isi angka 0 sampai 100.");
  input.value = "20,";
  listeners.input();
  listeners.blur();
  assert.equal(input.value, "20");
  assert.equal(input.validity, "");
  assert.equal(percentInputValue({ value: "" }), 0);
});
