import { describe, expect, it } from "vitest";
import { CARD_HEIGHT, CARD_WIDTH, isUpsideDown, pipLayout } from "./pipLayout";

describe("pipLayout", () => {
  it("draws as many pips as the card's value, from 2 to 10", () => {
    for (let value = 2; value <= 10; value++) expect(pipLayout(value)).toHaveLength(value);
  });

  it("draws no pips on an Ace or a face card", () => {
    for (const value of [1, 11, 12, 13]) expect(pipLayout(value)).toEqual([]);
  });

  it("keeps every pip inside the card and clear of the corner indexes", () => {
    for (let value = 2; value <= 10; value++) {
      for (const [x, y] of pipLayout(value)) {
        expect(x).toBeGreaterThan(12);
        expect(x).toBeLessThan(CARD_WIDTH - 12);
        expect(y).toBeGreaterThan(10);
        expect(y).toBeLessThan(CARD_HEIGHT - 10);
      }
    }
  });

  it("mirrors the layout: as many pips upside down as upright, the middle row aside", () => {
    // The 7 is the exception, as on a real card: its extra pip sits in the top half.
    for (const value of [2, 3, 4, 5, 6, 8, 9, 10]) {
      const pips = pipLayout(value).filter(([, y]) => y !== CARD_HEIGHT / 2);
      expect(pips.filter(isUpsideDown).length * 2).toBe(pips.length);
    }
  });
});
