import { describe, expect, it } from "vitest";
import type { BoardView } from "../../../net";
import { cardKey } from "../cards/cardKey";
import { personalPileCards } from "./personalPileCards";

const board = (personal: BoardView["personal"]): BoardView => ({ seat: 0, hand: [], personal, side: [[], [], [], []] });

describe("personalPileCards", () => {
  it("puts the backs bottom first, then the top card", () => {
    const top = { deck: "red", suit: "spades", value: 5 } as const;
    // The server lists the cards under the top nearest first.
    const cards = personalPileCards(board({ count: 3, top, colors: ["blue", "white"] }));
    expect(cards).toEqual([{ deck: "white" }, { deck: "blue" }, top]);
  });

  it("is only backs when the top is hidden, and empty when the pile is", () => {
    expect(personalPileCards(board({ count: 1, top: null, colors: ["red"] }))).toEqual([{ deck: "red" }]);
    expect(personalPileCards(board({ count: 0, top: null, colors: [] }))).toEqual([]);
  });
});

describe("cardKey", () => {
  it("names a face-up card by its face and a back by its deck", () => {
    expect(cardKey({ deck: "blue", suit: "hearts", value: 12 })).toBe("blue-hearts-12");
    expect(cardKey({ deck: "blue" })).toBe("blue-back");
  });
});
