import { describe, expect, it } from "vitest";
import { ScaleManager } from "./ScaleManager";
import type { Card } from "../../../protocol/types";

const card = (value: number): Card => ({ suit: "hearts", value, deck: "red" });
const scale = (...values: number[]): Card[] => values.map(card);

describe("ScaleManager.canPlaceOnScale", () => {
  it("accepts the next value in order", () => {
    expect(ScaleManager.canPlaceOnScale([scale(1, 2)], 0, card(3))).toBe(true);
  });

  it("rejects a value out of order", () => {
    expect(ScaleManager.canPlaceOnScale([scale(1, 2)], 0, card(5))).toBe(false);
  });

  it("lets a King stand in for any value", () => {
    expect(ScaleManager.canPlaceOnScale([scale(1, 2)], 0, card(13))).toBe(true);
    // The King took the 3's place, so a 4 comes next.
    expect(ScaleManager.canPlaceOnScale([scale(1, 2, 13)], 0, card(4))).toBe(true);
  });

  it("rejects a King on a King", () => {
    expect(ScaleManager.canPlaceOnScale([scale(1, 13)], 0, card(13))).toBe(false);
  });

  it("rejects an empty or missing scale", () => {
    expect(ScaleManager.canPlaceOnScale([[]], 0, card(1))).toBe(false);
    expect(ScaleManager.canPlaceOnScale([], 3, card(2))).toBe(false);
  });
});

describe("ScaleManager.openScale", () => {
  it("opens the first free scale with an Ace", () => {
    expect(ScaleManager.openScale([scale(1), [], []], card(1))).toBe(1);
  });

  it("refuses anything but an Ace", () => {
    expect(ScaleManager.openScale([[]], card(13))).toBeNull();
  });

  it("returns null when every scale is taken", () => {
    expect(ScaleManager.openScale([scale(1)], card(1))).toBeNull();
  });
});

describe("ScaleManager.visibleScaleIndices", () => {
  it("shows one empty scale on an empty table", () => {
    expect(ScaleManager.visibleScaleIndices([[], [], []])).toEqual([0]);
  });

  it("shows every scale up to the last one used, plus the first free one", () => {
    expect(ScaleManager.visibleScaleIndices([scale(1), [], scale(1), []])).toEqual([0, 1, 2]);
    expect(ScaleManager.visibleScaleIndices([scale(1), scale(1), [], []])).toEqual([0, 1, 2]);
  });
});
