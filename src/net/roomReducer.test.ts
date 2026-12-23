import { describe, expect, it } from "vitest";
import type { ServerEvent } from "./bindings";
import { allExamples, event } from "./fixtures";
import { initialRoomState, roomReducer, type InRoom, type RoomState } from "./roomReducer";
import { discardOf, turnStep } from "./selectors";

const NOW = 1_800_000_000_000;

function apply(state: RoomState, ...events: ServerEvent[]): RoomState {
  return events.reduce((s, e) => roomReducer(s, e, NOW), state);
}

function midGame(): InRoom {
  return apply(initialRoomState, event("welcome, to a player mid-game")) as InRoom;
}

function lobby(): InRoom {
  return apply(initialRoomState, event("welcome, to a spectator in the lobby")) as InRoom;
}

function game(state: RoomState) {
  if (state.status !== "in_room" || state.room.phase !== "playing") throw new Error("not playing");
  return state.room.game;
}

describe("roomReducer", () => {
  it("accepts every server example without throwing", () => {
    for (const { json } of allExamples) {
      if (json.kind !== "event") continue;
      expect(() => roomReducer(midGame(), json.event, NOW)).not.toThrow();
      expect(() => roomReducer(lobby(), json.event, NOW)).not.toThrow();
    }
  });

  it("takes the whole room from the welcome and measures the clock", () => {
    const state = roomReducer(initialRoomState, event("welcome, to a player mid-game"), NOW - 2_000) as InRoom;
    expect(state.status).toBe("in_room");
    expect(state.you.seat).toBe(0);
    expect(state.clockOffset).toBe(2_000);
    // Joined mid-turn: whether the draw happened is unknown.
    expect(state.turnDrawn).toBeNull();
  });

  it("ignores room events until the welcome", () => {
    expect(apply(initialRoomState, event("player_ready"))).toBe(initialRoomState);
    expect(apply(initialRoomState, event("knocking"))).toEqual({ status: "knocking" });
  });

  it("adds a drawn card to the end of the hand and takes it from the dealer", () => {
    const before = midGame();
    const after = apply(before, event("card_moved, a card Alice drew, as Alice sees it"));
    const hand = game(after).boards[0].hand;
    expect(hand).toHaveLength(6);
    expect(hand[5]).toEqual({ deck: "blue", suit: "spades", value: 9 });
    expect(game(after).dealer.count).toBe(game(before).dealer.count - 1);
    // Alice's turn: the draw happened.
    expect((after as InRoom).turnDrawn).toBe(true);
    expect(turnStep(after)).toBe("play");
  });

  it("moves a card from a hand onto a scale", () => {
    const after = apply(midGame(), event("card_moved, a card played onto a scale"));
    expect(game(after).boards[0].hand).toHaveLength(4);
    expect(game(after).scales[2]).toEqual({ scale_idx: 2, cards: [{ deck: "red", suit: "hearts", value: 4 }] });
  });

  it("moves a personal card to a side stack, then shows the next one", () => {
    const after = apply(
      midGame(),
      event("card_moved, from a personal pile to a side stack"),
      event("personal_pile_updated"),
    );
    const board = game(after).boards[1];
    expect(board.side[3]).toEqual([{ deck: "blue", suit: "clubs", value: 13 }]);
    expect(board.personal).toEqual({ count: 11, top: { deck: "red", suit: "diamonds", value: 6 }, colors: ["blue", "red", "red"] });
  });

  it("clears a completed scale", () => {
    const after = apply(midGame(), event("card_moved, a card played onto a scale"), event("scale_completed"));
    expect(game(after).scales[2]).toBeNull();
  });

  it("shows a finished scale's cards in the discard, and keeps them when cards are drawn", () => {
    const after = apply(midGame(), event("scale_completed"), event("dealer_updated"));
    expect(discardOf(game(after).dealer)).toHaveLength(12);
    expect(discardOf(game(after).dealer).at(-1)).toEqual({ deck: "red", suit: "hearts", value: 12 });

    const drawn = apply(after, event("card_moved, a card Alice drew, as Alice sees it"));
    expect(discardOf(game(drawn).dealer)).toHaveLength(12);
  });

  it("reads a dealer without a discard, from an older server, as an empty one", () => {
    expect(discardOf({ count: 10, preview: [] })).toEqual([]);
  });

  it("starts a new turn that needs a draw", () => {
    const after = apply(midGame(), event("turn")) as InRoom;
    expect(game(after).turn).toEqual({ seat: 1, number: 2, ends_at: 1_800_000_060_000 });
    expect(after.turnDrawn).toBe(false);
    // Seat 1's turn, and we are seat 0.
    expect(turnStep(after)).toBe("wait");
  });

  it("goes back to the lobby with the result when the game ends", () => {
    const after = apply(midGame(), event("game_over")) as InRoom;
    expect(after.room.phase).toBe("lobby");
    expect(after.room).not.toHaveProperty("game");
    expect(after.room.last_result).not.toBeNull();
    expect(after.room.seats.every((s) => s === null || !s.ready)).toBe(true);
  });

  it("keeps a bot ready when everyone else has to get ready again", () => {
    const withBot = apply(initialRoomState, event("welcome, to a player in a room with a bot")) as InRoom;
    expect(withBot.room.seats[1]).toMatchObject({ bot: "lenora", ready: true, connected: true });
    for (const name of ["settings_changed", "game_over"]) {
      const after = apply(withBot, event(name)) as InRoom;
      expect(after.room.seats.map((s) => s?.ready)).toEqual([false, true]);
    }
  });

  it("runs the lobby: ready, countdown, and a drop that stops it", () => {
    const ready = apply(lobby(), event("player_ready"), event("countdown")) as InRoom;
    expect(ready.room.seats[0]?.ready).toBe(true);
    expect(ready.room).toMatchObject({ phase: "countdown", starts_at: 1_800_000_003_000 });

    const stopped = apply(ready, { type: "player_ready", seat: 0, ready: false }) as InRoom;
    expect(stopped.room.phase).toBe("lobby");
    expect(stopped.room).not.toHaveProperty("starts_at");
  });

  it("tracks seats, connections and names", () => {
    const left = apply(lobby(), event("player_left")) as InRoom;
    expect(left.room.seats[1]).toBeNull();

    const joined = apply(left, event("player_joined")) as InRoom;
    expect(joined.room.seats[1]).toMatchObject({ name: "Bob", ready: false, connected: true });
    expect(joined.room.score).toEqual({ wins: [0, 0], draws: 0 });

    const dropped = apply(midGame(), event("connection, lost")) as InRoom;
    expect(dropped.room.seats[1]).toMatchObject({ connected: false, grace_until: 1_800_000_120_000 });
    const back = apply(dropped, event("connection, back")) as InRoom;
    expect(back.room.seats[1]?.connected).toBe(true);
    expect(back.room.seats[1]).not.toHaveProperty("grace_until");

    const renamed = apply(midGame(), event("player_renamed")) as InRoom;
    expect(renamed.room.seats[1]?.name).toBe("Roberto");
  });

  it("keeps chat, seat requests and the invite key", () => {
    const state = apply(lobby(), event("chat"), event("seat_requested"), event("seat_requested"), event("invite_link, to the host")) as InRoom;
    expect(state.room.chat.at(-1)).toEqual({ seat: null, name: "Carol", text: "nice move", at: 1_800_000_000_000 });
    expect(state.room.seat_requests).toHaveLength(1);
    expect(state.room.invite_key).toBe("q7rmx2kd9wbt4hzn8pcv3e");

    const answered = roomReducer(state, { type: "local/seat_request_answered", player_id: state.room.seat_requests[0].player_id });
    expect((answered as InRoom).room.seat_requests).toHaveLength(0);
  });

  it("does not change the state it was given", () => {
    const before = midGame();
    const copy = structuredClone(before);
    apply(before, event("card_moved, a card played onto a scale"), event("turn"), event("game_over"));
    expect(before).toEqual(copy);
  });
});
