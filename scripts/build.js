import { mkdir, readdir, copyFile, writeFile, rm } from "node:fs/promises";
import { resolve, extname } from "node:path";

const root = process.cwd();
const dist = resolve(root, "dist");
await rm(dist, { recursive: true, force: true });
await mkdir(resolve(dist, "market"), { recursive: true });
for (const directory of [".", "market"]) {
  for (const entry of await readdir(resolve(root, directory), { withFileTypes: true })) {
    if (!entry.isFile() || ![".html", ".js", ".css"].includes(extname(entry.name))) continue;
    await copyFile(resolve(root, directory, entry.name), resolve(dist, directory, entry.name));
  }
}
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY;
if (url || key) {
  if (!url || !key || !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url) || !key.startsWith("sb_publishable_")) {
    throw new Error("Fournissez une URL Supabase HTTPS et une clé publiable sb_publishable_.");
  }
  await writeFile(resolve(dist, "config.js"),
    `export const SUPABASE_URL = ${JSON.stringify(url)};\nexport const SUPABASE_PUBLISHABLE_KEY = ${JSON.stringify(key)};\n`);
}
console.log("Site généré dans dist/");
