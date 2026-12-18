import "./build.js";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, relative, extname, sep } from "node:path";

const root = resolve("dist");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };
createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const file = resolve(root, "." + (pathname.endsWith("/") ? pathname + "index.html" : pathname));
    const rel = relative(root, file);
    if (rel.startsWith(".." + sep) || rel === ".." || !types[extname(file)]) throw new Error("Invalid path");
    const content = await readFile(file);
    res.writeHead(200, { "Content-Type": types[extname(file)], "X-Content-Type-Options": "nosniff" });
    res.end(content);
  } catch {
    res.writeHead(404);
    res.end("Page introuvable");
  }
}).listen(Number(process.env.PORT || 8080), "127.0.0.1", () => console.log("DevSahim disponible sur http://127.0.0.1:" + (process.env.PORT || 8080)));
