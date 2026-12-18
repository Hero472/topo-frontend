import { describe, expect, it } from "vitest";
import type { BoardView } from "../../../net";
import { personalPile } from "./personalPile";

const board = (personal: BoardView["personal"]): BoardView => ({ seat: 0, hand: [], personal, side: [[], [], [], []] });

describe("personalPile", () => {
  it("shows the top card over the backs, nearest first", () => {
    const top = { deck: "red", suit: "spades", value: 5 } as const;
    expect(personalPile(board({ count: 3, top, colors: ["blue", "white"] }))).toEqual({ top, under: ["blue", "white"] });
  });

  it("shows the nearest back when the top is hidden, and nothing when the pile is empty", () => {
    expect(personalPile(board({ count: 2, top: null, colors: ["red", "blue"] }))).toEqual({
      top: { deck: "red" },
      under: ["blue"],
    });
    expect(personalPile(board({ count: 0, top: null, colors: [] }))).toEqual({ top: null, under: [] });
  });
});
