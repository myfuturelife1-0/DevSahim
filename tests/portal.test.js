import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("le portail présente les modules sans lien vers la console", async () => {
  const app=await readFile(new URL("../src/app.js",import.meta.url),"utf8");
  assert.match(app,/DevMarket/);
  assert.match(app,/DevSchool/);
  assert.doesNotMatch(app,/href="#admin"|href="[^"]*admin\//);
});
test("la console possède une entrée distincte", async () => {
  const html=await readFile(new URL("../admin/index.html",import.meta.url),"utf8");
  const script=await readFile(new URL("../src/admin.js",import.meta.url),"utf8");
  assert.match(html,/src="..\/src\/admin.js"/);
  assert.match(script,/role!=="admin"/);
});
