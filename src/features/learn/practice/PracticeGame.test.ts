import { describe, expect, it } from "vitest";
import type { Action, Card, ServerEvent } from "../../../net";
import { cardId, cards, mixedDeck } from "./cards";
import { OPPONENT, PracticeGame, Refused, YOU, type PracticeSetup } from "./PracticeGame";

const hand = cards("2s 5h 8c 9d Jh");
const personal = cards("7s 3h");

function start(setup: Partial<PracticeSetup["you"]> & Omit<PracticeSetup, "you"> = {}): PracticeGame {
  const { hand: h = hand, personal: p = personal, side, ...rest } = setup;
  return new PracticeGame({ you: { hand: h, personal: p, side }, ...rest });
}

/** A game whose first draw (of `draw`) has happened. */
function drawn(setup: Parameters<typeof start>[0] = {}): PracticeGame {
  const game = start(setup);
  game.play(YOU, { type: "draw" });
  return game;
}

/** The refusal's code; also checks that nothing changed. */
function refusal(game: PracticeGame, action: Action, seat = YOU): string {
  const before = game.view();
  try {
    game.play(seat, action);
  } catch (err) {
    expect(game.view()).toEqual(before);
    if (err instanceof Refused) return err.code;
    throw err;
  }
  return "accepted";
}

const mine = (game: PracticeGame) => game.view().boards[YOU];
const types = (events: ServerEvent[]) => events.map((e) => e.type);
const run = (text: string): Card[] => cards(text);
const toJack = "As 2s* 3s* 4s* 5s* 6s* 7s* 8s* 9s* 10s* Js*";

describe("cards", () => {
  it("reads the short way of writing them", () => {
    expect(cards(" As 10h*  Kd ")).toEqual([
      { suit: "spades", value: 1, deck: "red" },
      { suit: "hearts", value: 10, deck: "blue" },
      { suit: "diamonds", value: 13, deck: "red" },
    ]);
    expect(() => cards("1s")).toThrow();
    expect(() => cards("Ax")).toThrow();
  });

  it("mixes the same 104 cards the same way each time", () => {
    expect(new Set(mixedDeck().map(cardId)).size).toBe(104);
    expect(mixedDeck()).toEqual(mixedDeck());
  });
});

describe("the setup", () => {
  it("deals what the lesson says, and the rest of the deck around it", () => {
    const view = start({ scales: [run("As 2h")], draw: cards("Qs"), opponent: { personal: cards("4c") } }).view();
    expect(view.boards[YOU].hand).toEqual(hand);
    expect(view.boards[YOU].personal).toEqual({ count: 2, top: personal[0], colors: ["red"] });
    expect(view.boards[OPPONENT].hand).toHaveLength(5);
    expect(view.boards[OPPONENT].hand.every((card) => !("suit" in card))).toBe(true);
    expect(view.boards[OPPONENT].personal.top).toEqual(cards("4c")[0]);
    expect(view.scales[0]?.cards).toHaveLength(2);
    // 104, less two hands, two personal piles and the scale.
    expect(view.dealer.count).toBe(104 - 10 - 3 - 2);
    expect(view.turn).toMatchObject({ seat: YOU, number: 1 });
  });

  it("refuses a table that couldn't happen", () => {
    expect(() => start({ draw: cards("2s") })).toThrow(/twice/);
    expect(() => start({ scales: [run("As 3h*")] })).toThrow(/breaks the rules/);
    expect(() => start({ scales: [run("Kh")] })).toThrow(/breaks the rules/);
  });
});

describe("drawing", () => {
  it("comes first: any other move waits for it", () => {
    const game = start({ scales: [run("As")] });
    expect(refusal(game, { type: "play_hand", hand_idx: 0, scale_idx: 0 })).toBe("invalid_move");
    game.play(YOU, { type: "draw" });
    expect(refusal(game, { type: "draw" })).toBe("invalid_move");
  });

  it("can have happened already", () => {
    const game = start({ scales: [run("As")], drawn: true });
    expect(refusal(game, { type: "draw" })).toBe("invalid_move");
    expect(refusal(game, { type: "play_hand", hand_idx: 0, scale_idx: 0 })).toBe("accepted");
  });

  it("gives one card even with a full hand", () => {
    const game = start({ draw: cards("Qs Qh") });
    const events = game.play(YOU, { type: "draw" });
    expect(types(events)).toEqual(["card_moved", "dealer_updated"]);
    expect(mine(game).hand).toEqual([...hand, ...cards("Qs")]);
  });

  it("fills a short hand up to five", () => {
    const game = drawn({ hand: cards("2s 5h"), draw: cards("Qs Qh Qc") });
    expect(mine(game).hand).toEqual(cards("2s 5h Qs Qh Qc"));
  });

  it("shows only the backs of the opponent's cards", () => {
    const game = drawn();
    game.play(YOU, { type: "move_to_side", hand_idx: 0, stack_idx: 0 });
    const [moved] = game.play(OPPONENT, { type: "draw" });
    expect(moved.type === "card_moved" && Object.keys(moved.card)).toEqual(["deck"]);
  });
});

describe("scales", () => {
  it("open with an Ace only, on the first free place", () => {
    const game = drawn({ hand: cards("Ah 2s 5h 8c 9d"), scales: [run("As")] });
    expect(refusal(game, { type: "open_scale", hand_idx: 1 })).toBe("invalid_move");
    const [moved] = game.play(YOU, { type: "open_scale", hand_idx: 0 });
    expect(moved).toMatchObject({ to: { zone: "scale", scale: 1 } });
  });

  it("have eight places", () => {
    const aces = cards("As Ah Ac Ad As* Ah* Ac*").map((ace) => [ace]);
    const game = drawn({ hand: cards("Ad* 2s 5h 8c 9d"), scales: aces });
    game.play(YOU, { type: "open_scale", hand_idx: 0 });
    expect(game.view().scales.every(Boolean)).toBe(true);
  });

  it("go up one at a time, in any suit", () => {
    const game = drawn({ hand: cards("2h 4s 3c 8c 9d"), scales: [run("As")] });
    expect(refusal(game, { type: "play_hand", hand_idx: 1, scale_idx: 0 })).toBe("invalid_move");
    game.play(YOU, { type: "play_hand", hand_idx: 0, scale_idx: 0 });
    game.play(YOU, { type: "play_hand", hand_idx: 1, scale_idx: 0 });
    expect(game.view().scales[0]?.cards).toEqual(cards("As 2h 3c"));
  });

  it("clear at the Queen, and go to the discard", () => {
    const game = drawn({ hand: cards("Qh 2h 4s 3c 8c"), scales: [run(toJack)], draw: cards("9c") });
    const events = game.play(YOU, { type: "play_hand", hand_idx: 0, scale_idx: 0 });
    expect(types(events)).toEqual(["card_moved", "scale_completed", "dealer_updated"]);
    expect(game.view().scales[0]).toBeNull();
    expect(game.view().dealer.discard).toHaveLength(12);
  });

  it("come back into the draw pile when it runs low", () => {
    const game = drawn({ hand: cards("Qh 2h 4s 3c 8c"), scales: [run(toJack)] });
    game.play(YOU, { type: "play_hand", hand_idx: 0, scale_idx: 0 });
    let last = game.view().dealer.count;
    for (let i = 0; i < 200 && last > 10; i++) {
      game.play(game.turn, { type: "move_to_side", hand_idx: 0, stack_idx: 0 });
      game.play(game.turn, { type: "draw" });
      last = game.view().dealer.count;
    }
    expect(game.view().dealer).toMatchObject({ count: 10, discard: { length: 12 } });
    game.play(game.turn, { type: "move_to_side", hand_idx: 0, stack_idx: 0 });
    game.play(game.turn, { type: "draw" });
    expect(game.view().dealer).toMatchObject({ count: 10 + 12 - 1, discard: [] });
  });

  it("refuse cards and places that aren't there", () => {
    const game = drawn({ scales: [run("As")] });
    expect(refusal(game, { type: "play_hand", hand_idx: 9, scale_idx: 0 })).toBe("card_not_found");
    expect(refusal(game, { type: "play_side", stack_idx: 0, scale_idx: 0 })).toBe("card_not_found");
    expect(refusal(game, { type: "play_hand", hand_idx: 0, scale_idx: 8 })).toBe("invalid_move");
  });
});

describe("Kings", () => {
  it("stand in for any card, but not on another King or an empty place", () => {
    const game = drawn({ hand: cards("Kh Ks 3c 8c 9d"), scales: [run("As")] });
    expect(refusal(game, { type: "play_hand", hand_idx: 0, scale_idx: 1 })).toBe("invalid_move");
    game.play(YOU, { type: "play_hand", hand_idx: 0, scale_idx: 0 });
    expect(refusal(game, { type: "play_hand", hand_idx: 0, scale_idx: 0 })).toBe("invalid_move");
    // The King was the 2, so the 3 is next.
    game.play(YOU, { type: "play_hand", hand_idx: 1, scale_idx: 0 });
    expect(game.view().scales[0]?.cards).toEqual(cards("As Kh 3c"));
  });
});

describe("the personal pile", () => {
  it("shows its next card once the top one is played", () => {
    const game = drawn({ personal: cards("2d 7s 3h"), scales: [run("As")] });
    const events = game.play(YOU, { type: "play_personal", scale_idx: 0 });
    expect(types(events)).toEqual(["card_moved", "personal_pile_updated"]);
    expect(mine(game).personal).toEqual({ count: 2, top: cards("7s")[0], colors: ["red"] });
  });

  it("opens the first free place with an Ace, wherever it was aimed", () => {
    const game = drawn({ personal: cards("Ad 7s") });
    const [moved] = game.play(YOU, { type: "play_personal", scale_idx: 5 });
    expect(moved).toMatchObject({ to: { zone: "scale", scale: 0 } });
  });

  it("sends only a King to a side stack, and the turn goes on", () => {
    const game = drawn({ personal: cards("Kd 7s") });
    expect(types(game.play(YOU, { type: "move_personal_to_side", stack_idx: 2 }))).toEqual(["card_moved", "personal_pile_updated"]);
    expect(game.turn).toBe(YOU);
    expect(mine(game).side[2]).toEqual(cards("Kd"));
    expect(refusal(game, { type: "move_personal_to_side", stack_idx: 2 })).toBe("invalid_move");
  });

  it("can run out, and then has no card to play", () => {
    const game = drawn({ personal: cards("Ad") });
    game.play(YOU, { type: "play_personal", scale_idx: 0 });
    expect(game.result).toBeNull();
    expect(refusal(game, { type: "play_personal", scale_idx: 0 })).toBe("card_not_found");
  });
});

describe("the hand", () => {
  it("is dealt five new cards when it runs out on a scale", () => {
    const game = drawn({ hand: cards("As 2s 3s 4s"), draw: cards("5s Qs Qh Qc Qd Js") });
    game.play(YOU, { type: "open_scale", hand_idx: 0 });
    for (let i = 0; i < 3; i++) game.play(YOU, { type: "play_hand", hand_idx: 0, scale_idx: 0 });
    expect(mine(game).hand).toHaveLength(1);
    const events = game.play(YOU, { type: "play_hand", hand_idx: 0, scale_idx: 0 });
    expect(types(events)).toEqual([...Array<string>(6).fill("card_moved"), "dealer_updated"]);
    expect(mine(game).hand).toEqual(cards("Qs Qh Qc Qd Js"));
    expect(game.turn).toBe(YOU);
  });
});

describe("side stacks", () => {
  it("take a hand card, which ends the turn", () => {
    const game = drawn();
    const events = game.play(YOU, { type: "move_to_side", hand_idx: 1, stack_idx: 3 });
    expect(types(events)).toEqual(["card_moved", "turn"]);
    expect(events[1]).toMatchObject({ seat: OPPONENT, number: 2 });
    expect(mine(game).side[3]).toEqual(cards("5h"));
    expect(refusal(game, { type: "draw" })).toBe("not_your_turn");
  });

  it("give back their top card, to a scale", () => {
    const game = drawn({ side: [cards("9c 2d")], scales: [run("As")] });
    game.play(YOU, { type: "play_side", stack_idx: 0, scale_idx: 0 });
    expect(mine(game).side[0]).toEqual(cards("9c"));
    expect(refusal(game, { type: "play_side", stack_idx: 0, scale_idx: 0 })).toBe("invalid_move");
  });

  it("are four", () => {
    expect(refusal(drawn(), { type: "move_to_side", hand_idx: 0, stack_idx: 4 })).toBe("card_not_found");
  });
});

describe("a deck that runs out", () => {
  /**
   * Both players only store cards, until nothing is left to draw. Low cards
   * come first, so no Ace ends up on top of a side stack, able to move. The
   * opponent holds more cards, so your hand runs out first.
   */
  function drained(opponentPersonal: string) {
    const opponent = { hand: cards("2c 6h 8d 9h Jd Qd Qs"), personal: cards(opponentPersonal) };
    const you = { hand, personal: cards("7s") };
    const used = new Set([...hand, ...you.personal, ...opponent.hand, ...opponent.personal].map(cardId));
    const draw = mixedDeck().filter((card) => !used.has(cardId(card))).sort((a, b) => a.value - b.value);
    const game = drawn({ ...you, opponent, draw });
    const ends: ServerEvent[] = [];
    for (let i = 0; i < 500 && !game.result; i++) {
      const seat = game.turn;
      const { hand: left } = game.view().boards[seat];
      if (game.drawn && left.length === 0) break;
      const events = game.play(seat, game.drawn ? { type: "move_to_side", hand_idx: 0, stack_idx: 0 } : { type: "draw" });
      ends.push(...events.filter((e) => e.type === "turn" && e.ended_by === "stuck"));
    }
    return { game, ends };
  }

  it("is a draw when neither player can do anything", () => {
    const { game } = drained("6s");
    expect(game.view().dealer.count).toBe(0);
    expect(game.result).toMatchObject({ winner: null, reason: "no_moves_left" });
    expect(game.score).toEqual({ wins: [0, 0], draws: 1 });
  });

  it("passes over a player who can do nothing while the other still can", () => {
    const { game, ends } = drained("Kd 6s");
    expect(game.result).toBeNull();
    expect(game.turn).toBe(OPPONENT);
    expect(ends).not.toHaveLength(0);
  });
});

describe("winning", () => {
  const almost = { hand: cards("2s 3s 4s 5s"), personal: cards("Ad"), draw: cards("9s") };

  it("takes an empty personal pile and the last hand card on a side stack", () => {
    const game = drawn(almost);
    game.play(YOU, { type: "play_personal", scale_idx: 0 });
    for (let i = 0; i < 4; i++) game.play(YOU, { type: "play_hand", hand_idx: 0, scale_idx: 0 });
    const events = game.play(YOU, { type: "move_to_side", hand_idx: 0, stack_idx: 0 });
    expect(types(events)).toEqual(["card_moved", "game_over"]);
    expect(game.result).toMatchObject({ winner: YOU, reason: "cleared", turns: 1 });
    expect(game.result?.players[YOU]).toEqual({ cards_played: 5, cards_left: 0 });
    expect(game.result?.board.boards[OPPONENT].hand.every((card) => "suit" in card)).toBe(true);
    expect(refusal(game, { type: "draw" })).toBe("wrong_phase");
  });

  it("doesn't come while cards are left in the hand or the personal pile", () => {
    const game = drawn(almost);
    game.play(YOU, { type: "play_personal", scale_idx: 0 });
    game.play(YOU, { type: "move_to_side", hand_idx: 0, stack_idx: 0 });
    expect(game.result).toBeNull();
    expect(game.turn).toBe(OPPONENT);
  });
});
