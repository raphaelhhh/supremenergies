// Prépare dist/ pour un hébergeur de fichiers statiques classique (GitHub Pages, etc.).
// Ne tourne que si STATIC_HOST=1 : la publication par Lovable n'est pas modifiée.
//
// 1. Chaque page pré-rendue `chemin/index.html` est aussi écrite en `chemin.html` :
//    l'adresse sans barre finale (celle du sitemap et des liens) répond alors
//    directement, sans redirection vers `chemin/`.
// 2. Les routes de l'application sans page pré-rendue reçoivent une coquille neutre,
//    pour répondre en 200 comme aujourd'hui.
// 3. `404.html` : toute autre adresse affiche la page « introuvable » de l'application
//    avec un vrai code 404.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = resolve(root, "dist");

/** Coquille de l'application sans les balises propres à la page d'accueil. */
export function neutralShell(homeHtml, { title, noindex }) {
  let html = homeHtml
    .replace(/<link\b[^>]*\brel=["']canonical["'][^>]*>\s*/gi, "")
    .replace(/<meta\b[^>]*\bproperty=["']og:[^"']+["'][^>]*>\s*/gi, "")
    .replace(/<meta\b[^>]*\bname=["']twitter:[^"']+["'][^>]*>\s*/gi, "")
    .replace(/<meta\b[^>]*\bname=["'](description|robots)["'][^>]*>\s*/gi, "")
    .replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi, "")
    .replace(/<div id="seo-prerender"[\s\S]*?<\/nav>\s*<\/div>\s*/, "")
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`);
  if (noindex) html = html.replace("</head>", `  <meta name="robots" content="noindex, nofollow" />\n  </head>`);
  return html;
}

/** Routes fixes déclarées dans l'application (sans paramètre). */
export function staticAppRoutes(appSource) {
  return [...appSource.matchAll(/<Route\s+path="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((p) => p !== "/" && p !== "*" && !p.includes(":") && !p.includes("/."));
}

const PRIVATE_ROUTES = /^\/(auth|admin)(\/|$)/;

function walk(dir, found = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, found);
    else if (name === "index.html" && dir !== distDir) found.push(dir);
  }
  return found;
}

function run() {
  if (!existsSync(resolve(distDir, "index.html"))) {
    console.warn("[static-host] dist/index.html introuvable, skip");
    return;
  }
  const homeHtml = readFileSync(resolve(distDir, "index.html"), "utf8");

  let flat = 0;
  for (const dir of walk(distDir)) {
    writeFileSync(`${dir}.html`, readFileSync(join(dir, "index.html")));
    flat++;
    // Dossier sans autre contenu : la version « dossier » ne sert plus à rien.
    if (readdirSync(dir).length === 1) rmSync(dir, { recursive: true });
  }

  let shells = 0;
  const appSource = readFileSync(resolve(root, "src/App.tsx"), "utf8");
  for (const route of staticAppRoutes(appSource)) {
    const file = resolve(distDir, `.${route}.html`);
    if (existsSync(file)) continue;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, neutralShell(homeHtml, { title: "SupremEnergies", noindex: PRIVATE_ROUTES.test(route) }));
    shells++;
  }

  writeFileSync(
    resolve(distDir, "404.html"),
    neutralShell(homeHtml, { title: "Page introuvable (404) | SupremEnergies", noindex: true }),
  );
  console.log(`[static-host] ${flat} pages en .html, ${shells} coquilles, 404.html`);
}

if (process.env.STATIC_HOST === "1" && process.argv[1] === fileURLToPath(import.meta.url)) run();
