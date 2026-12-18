import test from "node:test";
import assert from "node:assert/strict";
import { cleanPhone, formatFcfa, orderTotal } from "../market/order-utils.js";

test("calcule les totaux entiers en FCFA", () => {
  assert.equal(orderTotal(2500, 3), 7500);
  assert.equal(orderTotal("2500", "2"), 5000);
});
test("refuse les quantités et prix invalides", () => {
  for (const [price, quantity] of [[0, 1], [100, 0], [100, 101], [100, 1.5], [NaN, 1], [Number.MAX_SAFE_INTEGER, 2]]) {
    assert.throws(() => orderTotal(price, quantity), RangeError);
  }
});
test("prépare les montants et numéros", () => {
  assert.match(formatFcfa(2500), /FCFA$/);
  assert.equal(cleanPhone("+228 90 00-00-00"), "22890000000");
});
