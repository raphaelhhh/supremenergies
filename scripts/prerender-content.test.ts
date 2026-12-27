import { describe, expect, test } from "bun:test";
import { backendOrigin, backendRequestAllowed, fillRoot, isFillable, pageUrl, withoutScripts } from "./prerender-content.mjs";

const page = (root: string, after: string) =>
  `<!doctype html><html><head><title>T</title></head><body>\n    <div id="root">${root}</div>\n    ${after}</body></html>`;
const SEO = `<div id="seo-prerender" style="position:absolute"><h1>Titre</h1><nav><a href="/">Accueil</a></nav>\n    </div>\n    `;
const TAIL = `<script src="https://cdn.gpteng.co/gptengineer.js" type="module"></script>\n  `;

describe("pages filled with their real content", () => {
  test("a file maps to the address visitors use", () => {
    expect(pageUrl("/d/index.html", "/d")).toBe("/");
    expect(pageUrl("/d/blog.html", "/d")).toBe("/blog");
    expect(pageUrl("/d/blog/index.html", "/d")).toBe("/blog");
    expect(pageUrl("/d/services/pompe-a-chaleur/paris.html", "/d")).toBe("/services/pompe-a-chaleur/paris");
  });

  test("private pages, redirects and the 404 page are left alone", () => {
    const html = page("", TAIL);
    expect(isFillable("/services", html)).toBe(true);
    expect(isFillable("/admin", html)).toBe(false);
    expect(isFillable("/auth", html)).toBe(false);
    expect(isFillable("/404", html)).toBe(false);
    expect(isFillable("/blog/ancien", `<html><head><meta http-equiv="refresh" content="0;url=/blog/x"></head></html>`)).toBe(false);
    expect(isFillable("/google123", "<html>google-site-verification</html>")).toBe(false);
  });

  test("content goes inside the app container and the hidden summary is removed", () => {
    const filled = fillRoot(page("", SEO + TAIL), `<main id="main-content"><h1>Vrai titre</h1></main>`);
    expect(filled).toContain(`<div id="root"><main id="main-content"><h1>Vrai titre</h1></main></div>`);
    expect(filled).not.toContain("seo-prerender");
    expect(filled).toContain("cdn.gpteng.co");
    expect(filled).toContain("<title>T</title>");
  });

  test("a container that already holds an article is replaced, nested blocks included", () => {
    const filled = fillRoot(page(`<main><article><div><div>Ancien</div></div></article></main>`, TAIL), `<main id="main-content">Nouveau</main>`);
    expect(filled).toContain(`<div id="root"><main id="main-content">Nouveau</main></div>`);
    expect(filled).not.toContain("Ancien");
  });

  test("a page with an unexpected shape is left as it is", () => {
    expect(fillRoot("<html><body><div id='app'></div></body></html>", "x")).toBeNull();
    expect(fillRoot(`<div id="root"></div>`, "x")).toBeNull();
  });

  test("while pages are built, the database can be read but never written", () => {
    const base = "https://base.example";
    expect(backendOrigin(`VITE_SUPABASE_PROJECT_ID="x"\nVITE_SUPABASE_URL="${base}"\n`)).toBe(base);
    expect(backendOrigin("AUTRE=1")).toBeNull();
    expect(backendRequestAllowed("GET", `${base}/rest/v1/blog_posts?select=id`)).toBe(true);
    expect(backendRequestAllowed("POST", `${base}/rest/v1/leads`)).toBe(false);
    expect(backendRequestAllowed("PATCH", `${base}/rest/v1/blog_posts?id=eq.1`)).toBe(false);
    expect(backendRequestAllowed("POST", `${base}/functions/v1/google-reviews`)).toBe(true);
    expect(backendRequestAllowed("POST", `${base}/functions/v1/send-lead-magnet`)).toBe(false);
    expect(backendRequestAllowed("POST", `${base}/functions/v1/track-site-audience`)).toBe(false);
    expect(backendRequestAllowed("POST", `${base}/functions/v1/record-consent`)).toBe(false);
    expect(backendRequestAllowed("POST", `${base}/auth/v1/token`)).toBe(false);
  });

  test("recorded content keeps structured data but no executable script", () => {
    const content = `<p>a</p><script>alert(1)</script><script type="application/ld+json">{"@type":"FAQPage"}</script><script src="x.js"></script>`;
    expect(withoutScripts(content)).toBe(`<p>a</p><script type="application/ld+json">{"@type":"FAQPage"}</script>`);
  });
});
