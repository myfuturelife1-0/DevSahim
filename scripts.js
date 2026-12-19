import { cp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { resolve, extname, sep } from "node:path";
import { config } from "./src/config.js";

const root = process.cwd();
if (process.argv[2] === "build") {
  const out = resolve(root, "dist");
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  for (const file of ["index.html", "src", "assets", "admin"]) await cp(resolve(root, file), resolve(out, file), { recursive: true });
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || config.supabaseUrl;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || config.supabaseKey;
  if (Boolean(url) !== Boolean(key)) throw new Error("Configurez les deux variables Supabase.");
  if (key && !key.startsWith("sb_publishable_") && key.split(".").length !== 3) throw new Error("Clé publique invalide.");
  if (key.startsWith("sb_secret_")) throw new Error("Clé secrète interdite.");
  if (key.split(".").length === 3 && JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role !== "anon") throw new Error("Seule une clé anon est autorisée.");
  await writeFile(resolve(out, "src/config.js"), "export const config = " + JSON.stringify({ supabaseUrl: url, supabaseKey: key }) + ";\n");
  console.log("Compilation disponible dans dist/");
} else {
  const base = resolve(root, process.env.SERVE_DIST === "1" ? "dist" : ".");
  const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml" };
  createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
      if (path !== "/" && path !== "/index.html" && path !== "/admin/" && path !== "/admin/index.html" && !path.startsWith("/src/") && !path.startsWith("/assets/")) throw new Error();
      const file = resolve(base, "." + (path === "/" ? "/index.html" : path === "/admin/" ? "/admin/index.html" : path));
      if (!file.startsWith(base + sep)) throw new Error();
      const data = await readFile(file);
      res.writeHead(200, { "Content-Type": mime[extname(file)] || "application/octet-stream", "X-Content-Type-Options": "nosniff" });
      res.end(data);
    } catch { res.writeHead(404); res.end("Introuvable"); }
  }).listen(Number(process.env.PORT || 8080), "127.0.0.1", () => console.log("http://127.0.0.1:" + (process.env.PORT || 8080)));
}
