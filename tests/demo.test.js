import test from "node:test";
import assert from "node:assert/strict";
import { config } from "../src/config.js";
config.supabaseUrl = "";
config.supabaseKey = "";
const { api, demo } = await import("../src/data.js");

test("parcours de démonstration vendeur et commande", async () => {
  const storage=new Map();
  globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
  assert.equal(demo,true);
  const catalog=await api.catalog();
  assert.ok(catalog.products.length);
  await api.order(catalog.products[0].id,2,"Client test","+22890000000");
  await api.auth("seller");
  const seller=await api.seller();
  assert.equal(seller.orders.length,1);
  await api.updateOrder(seller.orders[0].id,"confirmed");
  assert.equal((await api.seller()).orders[0].status,"confirmed");
  await api.logout();
  await assert.rejects(()=>api.seller());
});
