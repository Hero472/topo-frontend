import { describe, expect, it } from "vitest";
import { findMove, legalMoves } from "./moves";
import type { BoardView, Card, CardView, GameView, Scale } from "../../../net";

const card = (value: number): Card => ({ suit: "spades", value, deck: "blue" });
const scale = (...values: number[]): Scale => ({ scale_idx: 0, cards: values.map(card) });

function board(opts: { hand?: CardView[]; top?: Card | null; count?: number; side?: Card[][] } = {}): BoardView {
  const side = opts.side ?? [[], [], [], []];
  return {
    seat: 0,
    hand: opts.hand ?? [],
    personal: { count: opts.count ?? 13, top: opts.top ?? null, colors: [] },
    side: [side[0] ?? [], side[1] ?? [], side[2] ?? [], side[3] ?? []],
  };
}

function game(...scales: (Scale | null)[]): GameView {
  return {
    boards: [],
    scales: Array.from({ length: 8 }, (_, idx) => scales[idx] ?? null),
    dealer: { count: 40, preview: [], discard: [] },
    turn: { seat: 0, number: 1, ends_at: 0 },
  } as unknown as GameView;
}

const targets = (moves: ReturnType<typeof legalMoves>) =>
  moves.map((m) => (m.target.to === "scale" ? `scale ${m.target.index}` : `side ${m.target.stack}`));

describe("a hand card", () => {
  const me = board({ hand: [card(3), card(9)] });

  it("goes on a scale it fits, and the turn goes on", () => {
    const move = findMove(game(scale(1, 2)), me, { from: "hand", index: 0 }, { to: "scale", index: 0 });
    expect(move).toMatchObject({
      action: { type: "play_hand", hand_idx: 0, scale_idx: 0 },
      endsTurn: false,
      wins: false,
    });
  });

  it("goes on any side stack, which ends the turn", () => {
    const moves = legalMoves(game(scale(1, 2)), me, { from: "hand", index: 1 });
    expect(targets(moves)).toEqual(["side 0", "side 1", "side 2", "side 3"]);
    expect(moves[2]).toMatchObject({
      action: { type: "move_to_side", hand_idx: 1, stack_idx: 2 },
      endsTurn: true,
      wins: false,
    });
  });

  it("opens a scale on the free slot it is dropped on, if it is an Ace", () => {
    const moves = legalMoves(game(scale(1)), board({ hand: [card(1)] }), { from: "hand", index: 0 });
    expect(targets(moves).filter((t) => t.startsWith("scale"))).toEqual([
      "scale 1", "scale 2", "scale 3", "scale 4", "scale 5", "scale 6", "scale 7",
    ]);
  });

  it("can't be moved if it is face down", () => {
    expect(legalMoves(game(), board({ hand: [{ deck: "red" }] }), { from: "hand", index: 0 })).toEqual([]);
  });
});

describe("winning", () => {
  it("is moving your last hand card to a side stack with no personal pile left", () => {
    const me = board({ hand: [card(9)], count: 0 });
    const move = findMove(game(), me, { from: "hand", index: 0 }, { to: "side", stack: 3 });
    expect(move).toMatchObject({ endsTurn: false, wins: true });
  });

  it("needs the personal pile empty", () => {
    const me = board({ hand: [card(9)], top: card(4), count: 1 });
    expect(findMove(game(), me, { from: "hand", index: 0 }, { to: "side", stack: 0 })).toMatchObject({ wins: false });
  });

  it("needs it to be the last hand card", () => {
    const me = board({ hand: [card(9), card(8)], count: 0 });
    expect(findMove(game(), me, { from: "hand", index: 0 }, { to: "side", stack: 0 })).toMatchObject({ wins: false });
  });
});

describe("the personal pile's top card", () => {
  it("goes only on a scale", () => {
    const moves = legalMoves(game(scale(1, 2), scale(1)), board({ top: card(3) }), { from: "personal" });
    expect(targets(moves)).toEqual(["scale 0"]);
    expect(moves[0].action).toEqual({ type: "play_personal", scale_idx: 0 });
  });

  it("as a King, also goes on a side stack without ending the turn", () => {
    const moves = legalMoves(game(scale(1)), board({ top: card(13) }), { from: "personal" });
    expect(targets(moves)).toEqual(["scale 0", "side 0", "side 1", "side 2", "side 3"]);
    expect(moves[1]).toMatchObject({
      action: { type: "move_personal_to_side", stack_idx: 0 },
      endsTurn: false,
    });
  });

  it("as an Ace, opens only the first free slot (the server picks it)", () => {
    const moves = legalMoves(game(scale(1), null, scale(1)), board({ top: card(1) }), { from: "personal" });
    expect(targets(moves)).toEqual(["scale 1"]);
  });

  it("can't move when the pile is empty", () => {
    expect(legalMoves(game(), board({ count: 0 }), { from: "personal" })).toEqual([]);
  });
});

describe("a side stack's top card", () => {
  const me = board({ side: [[card(8), card(3)], [], [], []] });

  it("goes only on a scale, never on another side stack", () => {
    const moves = legalMoves(game(scale(1, 2)), me, { from: "side", stack: 0 });
    expect(targets(moves)).toEqual(["scale 0"]);
    expect(moves[0].action).toEqual({ type: "play_side", stack_idx: 0, scale_idx: 0 });
    expect(findMove(game(), me, { from: "side", stack: 0 }, { to: "side", stack: 1 })).toBeNull();
  });

  it("can't move from an empty stack", () => {
    expect(legalMoves(game(scale(1)), me, { from: "side", stack: 1 })).toEqual([]);
  });
});
