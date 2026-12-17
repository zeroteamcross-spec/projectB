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
