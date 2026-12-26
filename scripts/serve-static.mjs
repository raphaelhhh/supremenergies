// Sert dist/ comme un hébergeur de fichiers statiques (règles de GitHub Pages) :
// fichier exact, sinon `chemin.html`, sinon dossier (redirection vers `/dossier/`),
// sinon 404.html avec un code 404. Usage : node scripts/serve-static.mjs [port]
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const distDir = resolve(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const port = Number(process.argv[2] || 4173);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".pdf": "application/pdf", ".woff2": "font/woff2", ".mp4": "video/mp4", ".ico": "image/x-icon" };
const isFile = (p) => existsSync(p) && statSync(p).isFile();
const isDir = (p) => existsSync(p) && statSync(p).isDirectory();

createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const pathname = decodeURIComponent(url.pathname);
  const target = join(distDir, normalize(pathname));
  if (!target.startsWith(distDir)) return res.writeHead(400).end();
  const send = (file, status = 200) => {
    res.writeHead(status, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(readFileSync(file));
  };
  if (isFile(target)) return send(target);
  if (!pathname.endsWith("/") && isFile(`${target}.html`)) return send(`${target}.html`);
  if (isDir(target)) {
    if (!pathname.endsWith("/")) return res.writeHead(301, { location: `${pathname}/${url.search}` }).end();
    if (isFile(join(target, "index.html"))) return send(join(target, "index.html"));
  }
  send(join(distDir, "404.html"), 404);
}).listen(port, () => console.log(`dist servi sur http://localhost:${port}`));
