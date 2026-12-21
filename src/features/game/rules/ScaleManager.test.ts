import { describe, expect, it } from "vitest";
import { ScaleManager } from "./ScaleManager";
import type { Card, Scale } from "../../../net";

const card = (value: number): Card => ({ suit: "hearts", value, deck: "red" });
const scale = (...values: number[]): Scale => ({ scale_idx: 0, cards: values.map(card) });
const table = (...slots: (Scale | null)[]): (Scale | null)[] =>
  Array.from({ length: 8 }, (_, idx) => slots[idx] ?? null);

describe("ScaleManager.canPlaceOnScale", () => {
  it("accepts the next value in order", () => {
    expect(ScaleManager.canPlaceOnScale(table(scale(1, 2)), 0, card(3))).toBe(true);
  });

  it("rejects a value out of order", () => {
    expect(ScaleManager.canPlaceOnScale(table(scale(1, 2)), 0, card(5))).toBe(false);
  });

  it("lets a King stand in for any value", () => {
    expect(ScaleManager.canPlaceOnScale(table(scale(1, 2)), 0, card(13))).toBe(true);
    // The King took the 3's place, so a 4 comes next.
    expect(ScaleManager.canPlaceOnScale(table(scale(1, 2, 13)), 0, card(4))).toBe(true);
  });

  it("rejects a King on a King", () => {
    expect(ScaleManager.canPlaceOnScale(table(scale(1, 13)), 0, card(13))).toBe(false);
  });

  it("takes only an Ace on a free slot", () => {
    expect(ScaleManager.canPlaceOnScale(table(), 3, card(1))).toBe(true);
    expect(ScaleManager.canPlaceOnScale(table(), 3, card(2))).toBe(false);
  });

  it("rejects a slot past the eighth", () => {
    expect(ScaleManager.canPlaceOnScale(table(), 8, card(1))).toBe(false);
  });
});

describe("ScaleManager.fitsAnywhere", () => {
  it("finds a scale the card fits", () => {
    expect(ScaleManager.fitsAnywhere(table(scale(1), scale(1, 2)), card(3))).toBe(true);
    expect(ScaleManager.fitsAnywhere(table(scale(1), scale(1, 2)), card(5))).toBe(false);
  });
});

describe("ScaleManager.openScale", () => {
  it("opens the first free scale with an Ace", () => {
    expect(ScaleManager.openScale(table(scale(1)), card(1))).toBe(1);
  });

  it("refuses anything but an Ace", () => {
    expect(ScaleManager.openScale(table(), card(13))).toBeNull();
  });

  it("returns null when every scale is taken", () => {
    const full = Array.from({ length: 8 }, () => scale(1));
    expect(ScaleManager.openScale(full, card(1))).toBeNull();
  });
});

describe("ScaleManager.visibleScaleIndices", () => {
  it("shows one empty scale on an empty table", () => {
    expect(ScaleManager.visibleScaleIndices(table())).toEqual([0]);
  });

  it("shows every scale up to the last one used, plus the first free one", () => {
    expect(ScaleManager.visibleScaleIndices(table(scale(1), null, scale(1)))).toEqual([0, 1, 2]);
    expect(ScaleManager.visibleScaleIndices(table(scale(1), scale(1)))).toEqual([0, 1, 2]);
  });
});
