import { describe, expect, it } from "vitest";
import type { Card, Scale } from "./bindings";
import { backoffDelay, closePolicy } from "./closeCodes";
import { canPlaceOnScale } from "./rules";

const card = (value: number): Card => ({ suit: "hearts", value, deck: "red" });
const scale = (...values: number[]): Scale => ({ scale_idx: 0, cards: values.map(card) });

describe("canPlaceOnScale", () => {
  it("opens an empty slot only with an Ace", () => {
    expect(canPlaceOnScale(null, card(1))).toBe(true);
    expect(canPlaceOnScale(null, card(2))).toBe(false);
    expect(canPlaceOnScale(null, card(13))).toBe(false);
  });

  it("takes the next value, or a King for it, but not a King on a King", () => {
    expect(canPlaceOnScale(scale(1, 2), card(3))).toBe(true);
    expect(canPlaceOnScale(scale(1, 2), card(4))).toBe(false);
    expect(canPlaceOnScale(scale(1, 2), card(13))).toBe(true);
    expect(canPlaceOnScale(scale(1, 13), card(13))).toBe(false);
    expect(canPlaceOnScale(scale(1, 13), card(3))).toBe(true);
  });

  it("takes nothing once it has 12 cards", () => {
    const full = scale(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12);
    expect(canPlaceOnScale(full, card(13))).toBe(false);
  });
});

describe("close codes", () => {
  it("retries what can recover and stops on what can't", () => {
    expect(closePolicy(1013)).toEqual({ reason: "fell_behind", retry: "now" });
    expect(closePolicy(4001).retry).toBe("new_session");
    expect(closePolicy(4003)).toEqual({ reason: "other_tab", retry: "never" });
    expect(closePolicy(1006)).toEqual({ reason: "dropped", retry: "backoff" });
  });

  it("backs off from half a second up to ten", () => {
    expect(backoffDelay(0, () => 1)).toBe(500);
    expect(backoffDelay(3, () => 1)).toBe(4_000);
    expect(backoffDelay(20, () => 1)).toBe(10_000);
    expect(backoffDelay(20, () => 0)).toBe(5_000);
  });
});
