import { describe, expect, it } from "vitest";
import type { CreditedTitle } from "@/lib/data";
import { byYear, knownFor } from "./known-for";

const credit = (id: string, type: string, ratingCount: number, episodeCount?: number, year?: number) =>
  ({ id, title: id, type, ratingCount, episodeCount, year }) as unknown as CreditedTitle;

describe("knownFor", () => {
  it("ranks a main role above a guest spot on a bigger show", () => {
    const ranked = knownFor([credit("law-and-order", "tv", 745, 1), credit("severance", "tv", 3191, 19)]);
    expect(ranked.map((c) => c.id)).toEqual(["severance", "law-and-order"]);
  });
  it("discounts movie credits", () => {
    const ranked = knownFor([credit("small-movie", "movie", 3000), credit("lead-show", "tv", 2000, 94)]);
    expect(ranked[0].id).toBe("lead-show");
  });
  it("sorts newest first with undated last", () => {
    const sorted = byYear([credit("a", "tv", 0, 1, 2001), credit("b", "tv", 0, 1), credit("c", "tv", 0, 1, 2022)]);
    expect(sorted.map((c) => c.id)).toEqual(["c", "a", "b"]);
  });
});
