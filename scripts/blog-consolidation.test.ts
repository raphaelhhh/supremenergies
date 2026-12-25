import { describe, expect, test } from "bun:test";
import consolidation from "../src/data/blog-consolidation.json";

describe("Blog guide consolidation", () => {
  test("preserves the obsolete guide link with the stronger existing URL", () => {
    expect(consolidation.redirects["/blog/eco-ptz-2026-conditions-montant-duree-et-guide-complet-3"])
      .toBe("/blog/eco-ptz-2026-conditions-montant-duree-et-guide-complet-2");
  });
  for (const slug of [
    "cumul-maprimerenov-cee-2026-le-guide-complet-plafonds",
    "cumul-maprimerenov-cee-2026-le-guide-pour-payer-moins-cher",
    "cumul-maprimerenov-cee-2026-guide-et-plafonds-d-ecretement",
    "cumul-maprimerenov-cee-2026-guide-complet-des-aides",
    "cumul-maprimerenov-cee-2026-guide-complet-et-plafonds",
  ]) {
    test(`preserves the old CEE guide address: ${slug}`, () => {
      expect((consolidation.redirects as Record<string, string>)[`/blog/${slug}`])
        .toBe("/blog/cumul-maprimerenov-cee-2026-le-guide-complet-des-aides");
    });
  }
  test("never redirects to an address that is itself redirected", () => {
    for (const target of Object.values(consolidation.redirects)) {
      expect(Object.keys(consolidation.redirects)).not.toContain(target);
    }
  });
  test("never redirects one of the retained guides", () => {
    for (const slug of consolidation.guideSlugs) {
      expect(Object.keys(consolidation.redirects)).not.toContain(`/blog/${slug}`);
    }
  });
  test("merges the repeated solar profitability articles into a single one", () => {
    const redirects = consolidation.redirects as Record<string, string>;
    for (const suffix of ["-1", "-2", "-vraiment"]) {
      expect(redirects[`/blog/rentabilite-panneaux-solaires-2026-combien-ca-rapporte${suffix}`])
        .toBe("/blog/rentabilite-panneaux-solaires-2026-combien-ca-rapporte");
    }
  });
});