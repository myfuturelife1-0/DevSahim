import test from "node:test";
import assert from "node:assert/strict";
import { revenuePlan } from "../src/revenue.js";
test("estime les ventes nécessaires à 8 %",()=>{
  assert.deepEqual(revenuePlan(5000),{sales:375000,orders:75});
  assert.deepEqual(revenuePlan(10000),{sales:375000,orders:38});
  assert.throws(()=>revenuePlan(0));
});
