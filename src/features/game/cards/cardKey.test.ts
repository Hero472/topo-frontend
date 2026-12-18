import { describe, expect, it } from "vitest";
import { cardKey } from "./cardKey";

describe("cardKey", () => {
  it("names a face-up card by its face and a back by its deck", () => {
    expect(cardKey({ deck: "blue", suit: "hearts", value: 12 })).toBe("blue-hearts-12");
    expect(cardKey({ deck: "blue" })).toBe("blue-back");
  });
});
