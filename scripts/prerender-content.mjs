// Remplit chaque page de dist/ avec son vrai contenu.
//
// Le site est une application : sans cette étape, le fichier HTML d'une page ne contient
// qu'un titre et un court résumé caché, et le texte n'apparaît qu'après exécution du code
// dans le navigateur. Ici, un Chrome sans fenêtre ouvre chaque page du site fabriqué,
// attend qu'elle soit affichée, puis enregistre son contenu dans le fichier servi.
// Les moteurs de recherche lisent alors la page entière dès le premier chargement.
//
// - Ne tourne que si STATIC_HOST=1 (hébergement statique), après scripts/static-host.mjs.
// - N'échoue jamais la fabrication : sans Chrome, ou si une page ne se charge pas, la page
//   concernée reste telle qu'elle était.
// - Pendant cette étape le site sait qu'il est « en fabrication » (window.__PRERENDER__) :
//   pas de bandeau cookies, pas de mesure d'audience, pas de publicité, et toute écriture
//   vers la base est bloquée ici même.
import { spawn } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = resolve(root, "dist");

const PRIVATE = /^\/(auth|admin|\.lovable)(\/|$)/;
const SEO_BLOCK = /<div id="seo-prerender"[\s\S]*?<\/nav>\s*<\/div>\s*/;
const ROOT_OPEN = '<div id="root">';
// Ce qui suit toujours le conteneur de l'application dans nos pages.
const AFTER_ROOT = ['<div id="seo-prerender"', "<!-- IMPORTANT: DO NOT REMOVE THIS SCRIPT TAG", '<script src="https://cdn.gpteng.co', "</body>"];

/** Adresse publique d'un fichier de dist/ (`a/b.html` et `a/b/index.html` donnent `/a/b`). */
export function pageUrl(file, dist = distDir) {
  const parts = relative(dist, file).split(sep);
  const last = parts.pop();
  if (last !== "index.html") parts.push(last.replace(/\.html$/, ""));
  return `/${parts.join("/")}`;
}

/** Vrai si ce fichier est une page du site à remplir. */
export function isFillable(url, html) {
  if (url === "/404" || PRIVATE.test(url)) return false;
  if (/<meta\s+http-equiv=["']refresh["']/i.test(html)) return false; // simple redirection
  return html.includes(ROOT_OPEN);
}

/** Retire les scripts exécutables d'un contenu enregistré (les données structurées restent). */
export function withoutScripts(content) {
  return content.replace(/<script\b(?![^>]*type=["']application\/ld\+json["'])[^>]*>[\s\S]*?<\/script>/gi, "");
}

/**
 * Place `content` dans le conteneur de l'application et retire le résumé caché devenu inutile.
 * Rend null si la page n'a pas la forme attendue : elle est alors laissée telle quelle.
 */
export function fillRoot(html, content) {
  const start = html.indexOf(ROOT_OPEN);
  if (start === -1) return null;
  const from = start + ROOT_OPEN.length;
  const next = AFTER_ROOT.map((marker) => html.indexOf(marker, from)).filter((i) => i !== -1);
  if (!next.length) return null;
  const end = html.lastIndexOf("</div>", Math.min(...next));
  if (end < from) return null;
  return (html.slice(0, from) + withoutScripts(content) + html.slice(end)).replace(SEO_BLOCK, "");
}

function htmlFiles(dir, found = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) htmlFiles(full, found);
    else if (name.endsWith(".html")) found.push(full);
  }
  return found;
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium-browser",
    "/usr/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ];
  return candidates.find((p) => p && existsSync(p)) ?? null;
}

const PIXEL = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");

/** Adresse de la base du site, lue dans .env (VITE_SUPABASE_URL). */
export function backendOrigin(envText) {
  const match = envText.match(/^VITE_SUPABASE_URL\s*=\s*["']?([^"'\s]+)/m);
  try {
    return match ? new URL(match[1]).origin : null;
  } catch {
    return null;
  }
}

/**
 * Ce qu'une page a le droit de demander à la base pendant la fabrication : lire, jamais écrire.
 * Une seule fonction est permise, celle qui lit la note Google.
 */
export function backendRequestAllowed(method, url) {
  const { pathname } = new URL(url);
  if (pathname.startsWith("/functions/v1/")) return pathname === "/functions/v1/google-reviews";
  if (pathname.startsWith("/rest/v1/")) return ["GET", "HEAD", "OPTIONS"].includes(method);
  return false;
}

/** Décide du sort de chaque requête faite par une page pendant la fabrication. */
function route(request, origin, backend) {
  const url = request.url();
  const type = request.resourceType();
  if (url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:")) return request.continue();
  if (backend && url.startsWith(`${backend}/`)) {
    return backendRequestAllowed(request.method(), url) ? request.continue() : request.abort();
  }
  // Images d'autres sites : une image vide suffit, seul le texte de la page nous intéresse.
  if (type === "image") return request.respond({ status: 200, contentType: "image/gif", body: PIXEL });
  // Tout le reste (publicité, outils tiers, vidéos, polices distantes) est inutile ici.
  return request.abort();
}

async function snapshot(browser, origin, backend, url) {
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1280, height: 900 });
    await page.evaluateOnNewDocument(() => {
      window.__PRERENDER__ = true;
    });
    await page.setRequestInterception(true);
    page.on("request", (request) => {
      Promise.resolve(route(request, origin, backend)).catch(() => {});
    });
    await page.goto(origin + url, { waitUntil: "networkidle0", timeout: 45000 });
    await page.waitForFunction(
      () => {
        const main = document.querySelector("#main-content");
        if (!main || main.querySelector('[aria-busy="true"]')) return false;
        const text = main.textContent.trim();
        return text.length > 150 && !text.includes("Chargement des articles") && !text.startsWith("Chargement...");
      },
      { timeout: 15000 },
    );
    return await page.evaluate(() => {
      if (document.querySelector('meta[name="prerender-status-code"][content="404"]')) return { skip: "introuvable" };
      return { content: document.getElementById("root").innerHTML };
    });
  } finally {
    await page.close().catch(() => {});
  }
}

async function run() {
  if (!existsSync(resolve(distDir, "index.html"))) return console.warn("[prerender-content] dist/ introuvable, étape ignorée");
  const chrome = findChrome();
  if (!chrome) return console.warn("[prerender-content] Chrome introuvable : les pages restent sans contenu enregistré");

  // Une adresse peut exister en deux fichiers (`blog.html` et `blog/index.html`) : même contenu.
  const pages = new Map();
  for (const file of htmlFiles(distDir)) {
    const url = pageUrl(file);
    if (!isFillable(url, readFileSync(file, "utf8"))) continue;
    pages.set(url, [...(pages.get(url) ?? []), file]);
  }

  const envFile = resolve(root, ".env");
  const backend = process.env.VITE_SUPABASE_URL
    ? new URL(process.env.VITE_SUPABASE_URL).origin
    : existsSync(envFile) ? backendOrigin(readFileSync(envFile, "utf8")) : null;
  if (!backend) console.warn("[prerender-content] adresse de la base inconnue : les pages du blog resteront sans contenu");

  const port = 4300 + Math.floor(Math.random() * 500);
  const origin = `http://localhost:${port}`;
  const server = spawn(process.execPath, [resolve(root, "scripts/serve-static.mjs"), String(port)], { stdio: "ignore" });
  const { default: puppeteer } = await import("puppeteer-core");
  let browser;
  let filled = 0;
  const skipped = [];
  try {
    await new Promise((ready) => setTimeout(ready, 800));
    browser = await puppeteer.launch({
      executablePath: chrome,
      headless: true,
      args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
    });
    const queue = [...pages.keys()].sort();
    const worker = async () => {
      for (let url = queue.shift(); url !== undefined; url = queue.shift()) {
        try {
          const result = await snapshot(browser, origin, backend, url);
          if (!result.content || result.content.length > 2_000_000) {
            skipped.push(`${url} (${result.skip ?? "contenu trop lourd"})`);
            continue;
          }
          let written = false;
          for (const file of pages.get(url)) {
            const html = fillRoot(readFileSync(file, "utf8"), result.content);
            if (!html) continue;
            writeFileSync(file, html, "utf8");
            written = true;
          }
          if (written) filled++;
          else skipped.push(`${url} (forme inattendue)`);
        } catch (error) {
          skipped.push(`${url} (${String(error.message ?? error).split("\n")[0].slice(0, 80)})`);
        }
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
  } finally {
    await browser?.close().catch(() => {});
    server.kill();
  }
  console.log(`[prerender-content] ${filled} pages remplies sur ${pages.size}`);
  if (skipped.length) console.warn(`[prerender-content] ${skipped.length} pages laissées telles quelles :\n  ${skipped.slice(0, 30).join("\n  ")}`);
}

if (process.env.STATIC_HOST === "1" && process.argv[1] === fileURLToPath(import.meta.url)) {
  run().catch((error) => {
    // Jamais bloquant : le site se met en ligne même si cette étape échoue.
    console.warn("[prerender-content] étape interrompue :", error?.message ?? error);
  });
}
