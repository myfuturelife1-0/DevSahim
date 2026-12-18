import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, access } from "node:fs/promises";
import { resolve, dirname } from "node:path";

test("les liens locaux des pages existent", async () => {
  for (const dir of [".", "market"]) {
    for (const name of await readdir(dir)) {
      if (!name.endsWith(".html")) continue;
      const file = resolve(dir, name);
      const html = await readFile(file, "utf8");
      for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
        const link = match[1].split(/[?#]/)[0];
        if (!link || /^(https?:|mailto:|tel:|\/\/)/i.test(link)) continue;
        await assert.doesNotReject(access(resolve(dirname(file), link)), `${name} : ${link}`);
      }
    }
  }
});
