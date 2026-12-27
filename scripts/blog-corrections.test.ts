import { describe, expect, test } from "bun:test";
import corrections from "../src/data/blog-corrections.json";
import titles from "../src/data/blog-titles.json";
import { withCorrectedTitles } from "../src/lib/blog-titles";
import { correctContent, correctPost, internalQuoteLinks, plainText, type Correction } from "../src/lib/blog-corrections";

const ARTICLE = `<p>Le <strong>prix truc 2026</strong> est de 100 €. MaPrimeRénov' paie tout.</p>

<h2>Le prix truc 2026 en détail</h2>
<p>Le marché a changé. Blabla.</p>
<ul><li><strong>Étape 1 :</strong> ancien texte.</li><li>Étape 2 : inchangée.</li></ul>

<h2>Les aides en 2026</h2>
<p>Forfait de 5 000 €.</p>
<h3>Sous-partie</h3>
<p>Encore du forfait.</p>

<h2>Questions fréquentes</h2>
<h3>Ancienne question ?</h3>
<p>Ancienne réponse.</p>
<h3>Question gardée ?</h3>
<p>Réponse gardée.</p>
<div class="cta"><h3>Un projet ?</h3><p>Appelez-nous.</p></div>`;

describe("editorial corrections applied to blog articles", () => {
  test("each kind of correction replaces exactly its target", () => {
    const { html, missed } = correctContent(ARTICLE, {
      intro: "<p>Nouvelle introduction.</p>",
      sections: { "Les aides en 2026": "<h2>Les aides en 2027</h2>\n<p>Prime CEE.</p>" },
      blocks: { "Ancienne question ?": "<h3>Nouvelle question ?</h3>\n<p>Nouvelle réponse.</p>" },
      elements: { "Le marché a changé": "<p>Paragraphe corrigé.</p>", "Étape 1": "<li>Étape 1 : nouveau texte.</li>" },
      rename: { "Le prix truc 2026 en détail": "Le prix en détail" },
      phrases: [["inchangée", "gardée telle quelle"]],
    });
    expect(missed).toEqual([]);
    const text = plainText(html);
    expect(text.startsWith("Nouvelle introduction.")).toBe(true);
    expect(text).not.toContain("paie tout");
    expect(html).toContain("<h2>Le prix en détail</h2>");
    expect(text).toContain("Paragraphe corrigé.");
    expect(text).toContain("Étape 1 : nouveau texte.");
    expect(text).toContain("Étape 2 : gardée telle quelle.");
    expect(text).toContain("Les aides en 2027 Prime CEE.");
    // Toute l'ancienne partie part, sous-partie comprise, et la partie suivante reste.
    expect(text).not.toContain("forfait");
    expect(text).not.toContain("Forfait");
    expect(text).toContain("Questions fréquentes");
    expect(text).toContain("Nouvelle question ? Nouvelle réponse.");
    expect(text).not.toContain("Ancienne");
    expect(text).toContain("Question gardée ? Réponse gardée.");
    // Le bloc d'appel en fin d'article n'est jamais emporté par un remplacement.
    expect(html).toContain(`<div class="cta"><h3>Un projet ?</h3><p>Appelez-nous.</p></div>`);
  });

  test("a correction whose target has disappeared changes nothing and says so", () => {
    const { html, missed } = correctContent(ARTICLE, {
      sections: { "Partie inconnue": "<h2>X</h2>", "Questions fréquentes": "<h2>Dernière partie</h2>" },
      blocks: { "Bloc inconnu": "<h3>X</h3>" },
      elements: { "Paragraphe inconnu": "" },
      rename: { "Titre inconnu": "X" },
      phrases: [["expression inconnue", "x"]],
    });
    expect(html).toBe(ARTICLE);
    // La dernière partie n'a pas de fin repérable : on refuse d'y toucher.
    expect(missed).toHaveLength(6);
  });

  test("an article gets its corrected title, description, date and content; others are untouched", () => {
    const slug = Object.keys(corrections)[0];
    const post = { slug, title: "Ancien titre", excerpt: "Ancien", meta_description: "Ancienne", updated_at: "2026-10-01T00:00:00Z", content: "<p>x</p>" };
    const fixed = correctPost(post);
    expect(fixed.title).toBe((corrections as Record<string, Correction>)[slug].title);
    expect(fixed.updated_at?.startsWith("2026-12-27")).toBe(true);
    const other = { slug: "article-sans-correction", title: "Titre", content: "<p>x</p>" };
    expect(correctPost(other)).toBe(other);
    // Une liste d'articles ne porte pas le contenu : seuls les champs présents sont corrigés.
    expect(Object.keys(correctPost({ slug, title: "Ancien titre" }))).toEqual(["slug", "title"]);
  });

  test("the light title file used by article lists says the same as the corrections", () => {
    const expected: Record<string, { title?: string; excerpt?: string }> = {};
    for (const [slug, raw] of Object.entries(corrections as Record<string, Correction>)) {
      const entry = { ...(raw.title ? { title: raw.title } : {}), ...(raw.excerpt ? { excerpt: raw.excerpt } : {}) };
      if (Object.keys(entry).length) expected[slug] = entry;
    }
    expect(titles as Record<string, unknown>).toEqual(expected);
    const slug = Object.keys(expected).find((s) => expected[s].title)!;
    expect(withCorrectedTitles([{ slug, title: "Ancien" }, { slug: "autre", title: "Inchangé" }])).toEqual([
      { slug, title: expected[slug].title },
      { slug: "autre", title: "Inchangé" },
    ]);
  });

  test("quote buttons of old articles lead to the site's own quote form", () => {
    const button = `<a href="https://docs.google.com/forms/d/e/abc/viewform" target="_blank" rel="noopener noreferrer" style="x">Devis</a>`;
    expect(internalQuoteLinks(button)).toBe(`<a href="/devis-gratuit" style="x">Devis</a>`);
    expect(internalQuoteLinks(`<a href="https://france-renov.gouv.fr/" target="_blank">x</a>`)).toContain("france-renov.gouv.fr");
    // Vaut aussi pour un article qui n'a aucune autre correction.
    expect(correctPost({ slug: "article-sans-correction", content: button }).content).toContain(`href="/devis-gratuit"`);
  });

  test("corrections never present the company as RGE, promise an aid or keep a closed scheme alive", () => {
    for (const [slug, raw] of Object.entries(corrections as Record<string, Correction>)) {
      const written = [raw.title, raw.metaDescription, raw.excerpt, raw.intro, ...Object.values(raw.sections ?? {}), ...Object.values(raw.blocks ?? {}), ...Object.values(raw.elements ?? {}), ...Object.values(raw.rename ?? {}), ...(raw.phrases ?? []).map(([, to]) => to)]
        .filter(Boolean)
        .join(" ");
      const text = plainText(written);
      expect([slug, /SupremEnergies[^.]*RGE|RGE[^.]*SupremEnergies/.test(text)]).toEqual([slug, false]);
      expect([slug, /garanti[rt]? l'obtention|aide garantie|70 000/.test(text)]).toEqual([slug, false]);
      if (raw.title) expect([slug, raw.title.length <= 75]).toEqual([slug, true]);
      if (raw.metaDescription) expect([slug, raw.metaDescription.length <= 160]).toEqual([slug, true]);
      // Les seules mentions de 2026 sont des dates précises (« 11 décembre 2026 », « 1er janvier 2026 »).
      expect([slug, text.replace(/\d+(er)? [a-zéû]+ 2026/g, "").includes("2026")]).toEqual([slug, false]);
    }
  });
});
