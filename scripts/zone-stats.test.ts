import { describe, expect, test } from "bun:test";
import stats from "../src/data/zone-stats.json";
import { zones } from "../src/data/zones";
import { getZoneStats, serviceCityHighlight, zoneHighlights } from "../src/lib/zone-stats";

describe("city figures (INSEE, ADEME)", () => {
  test("every city page has its own figures", () => {
    for (const slug of Object.keys(zones)) {
      expect(getZoneStats(slug)).not.toBeNull();
    }
    expect(Object.keys(stats.zones).sort()).toEqual(Object.keys(zones).sort());
  });

  test("percentages stay between 0 and 100", () => {
    for (const slug of Object.keys(zones)) {
      const s = getZoneStats(slug)!;
      for (const key of Object.keys(s).filter((k) => k.startsWith("pct")) as (keyof typeof s)[]) {
        expect(s[key]).toBeGreaterThanOrEqual(0);
        expect(s[key]).toBeLessThanOrEqual(100);
      }
      expect(s.pctFg).toBeLessThanOrEqual(s.pctEfg);
    }
  });

  test("no two cities share the same text", () => {
    const texts = Object.values(zones).map((z) => zoneHighlights("X", getZoneStats(z.slug)!).join(" "));
    expect(new Set(texts).size).toBe(texts.length);
    const pac = Object.values(zones).map((z) => serviceCityHighlight("pompe-a-chaleur", "X", getZoneStats(z.slug)!));
    expect(new Set(pac).size).toBe(pac.length);
  });
});
