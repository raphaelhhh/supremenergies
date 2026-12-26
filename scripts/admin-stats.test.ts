import { describe, expect, test } from "bun:test";
import { audiencePerDay, audienceTotals, countBy, countPerDay, lastDays, parisDay, sum, topPages } from "../src/lib/admin-stats";

const rows = [
  { day: "2026-12-25", page_path: "/", event: "page_view", total: 10 },
  { day: "2026-12-25", page_path: "/", event: "quote_click", total: 2 },
  { day: "2026-12-26", page_path: "/", event: "page_view", total: 5 },
  { day: "2026-12-26", page_path: "/contact", event: "page_view", total: 7 },
  { day: "2026-12-26", page_path: "/contact", event: "phone_click", total: 1 },
  { day: "2026-11-01", page_path: "/blog", event: "page_view", total: 99 },
];

describe("admin dashboard figures", () => {
  test("days follow Paris time, oldest first", () => {
    const days = lastDays(3, new Date("2026-12-26T23:30:00Z")); // déjà le 27 à Paris
    expect(days).toEqual(["2026-12-25", "2026-12-26", "2026-12-27"]);
    expect(parisDay("2026-12-26T23:30:00Z")).toBe("2026-12-27");
  });

  test("a day without anything counts zero", () => {
    const days = ["2026-12-24", "2026-12-25", "2026-12-26"];
    expect(countPerDay(days, ["2026-12-26T09:00:00Z", "2026-12-26T10:00:00Z"]).map((p) => p.value)).toEqual([0, 0, 2]);
    expect(audiencePerDay(days, rows, "page_view").map((p) => p.value)).toEqual([0, 10, 12]);
    expect(sum(audiencePerDay(days, rows, "page_view"))).toBe(22);
  });

  test("totals and top pages ignore what is outside the period", () => {
    const days = ["2026-12-25", "2026-12-26"];
    expect(audienceTotals(days, rows)).toEqual({ page_view: 22, quote_click: 2, phone_click: 1 });
    expect(topPages(days, rows)).toEqual([
      { path: "/", views: 15, quoteClicks: 2, phoneClicks: 0 },
      { path: "/contact", views: 7, quoteClicks: 0, phoneClicks: 1 },
    ]);
  });

  test("breakdown sorts by frequency and names missing values", () => {
    expect(countBy(["a", "b", "a", ""], (x) => x)).toEqual([["a", 2], ["b", 1], ["Non renseigné", 1]]);
  });
});
