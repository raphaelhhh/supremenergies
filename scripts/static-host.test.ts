import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { neutralShell, staticAppRoutes } from "./static-host.mjs";

const home = `<html><head><title>Accueil</title>
<meta name="description" content="x" /><link rel="canonical" href="https://supremenergies.com/" />
<meta property="og:url" content="https://supremenergies.com/" />
<script type="application/ld+json">{"a":1}</script>
<script type="module" src="/assets/index.js"></script></head>
<body><div id="root"></div>
<div id="seo-prerender"><h1>Accueil</h1><nav><a href="/">Accueil</a></nav></div></body></html>`;

describe("static host output", () => {
  test("the neutral shell keeps the app and drops the home page tags", () => {
    const html = neutralShell(home, { title: "Page introuvable", noindex: true });
    expect(html).toContain('<div id="root"></div>');
    expect(html).toContain("/assets/index.js");
    expect(html).toContain("<title>Page introuvable</title>");
    expect(html).toContain('content="noindex, nofollow"');
    expect(html).not.toContain("canonical");
    expect(html).not.toContain("seo-prerender");
    expect(html).not.toContain("ld+json");
    expect(html).not.toContain("og:url");
  });

  test("fixed routes are read from the app, without parameters or wildcard", () => {
    const routes = staticAppRoutes(readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8"));
    expect(routes).toContain("/contact");
    expect(routes).toContain("/conditions-generales");
    expect(routes.some((r) => r.includes(":") || r === "*" || r === "/")).toBe(false);
  });
});
