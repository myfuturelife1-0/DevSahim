import test from "node:test";
import assert from "node:assert/strict";
import { total, money, digits, escapeHtml, safeImage, slugify } from "../src/domain.js";

test("calcule les montants et valide les quantités", () => {
  assert.equal(total(2500, 3), 7500);
  for (const [p,q] of [[0,1],[5,0],[5,101],[5,1.2],[NaN,1],[Number.MAX_SAFE_INTEGER,2]]) {
    assert.throws(()=>total(p,q));
  }
});
test("prépare les valeurs affichées", () => {
  assert.match(money(2500), /FCFA$/);
  assert.equal(escapeHtml('<script>"&'), "&lt;script&gt;&quot;&amp;");
  assert.equal(digits("+228 90 00 00 00"), "22890000000");
  assert.equal(slugify("Épicerie Kéo"), "epicerie-keo");
});
test("refuse les URL d’image dangereuses", () => {
  assert.equal(safeImage("javascript:alert(1)"), "");
  assert.equal(safeImage("data:text/html,test"), "");
  assert.equal(safeImage("https://example.com/image.png"), "https://example.com/image.png");
});
