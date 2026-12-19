import { describe, expect, it } from "vitest";
import type { Card, ServerEvent, Zone } from "../../../net";
import { addToLog, cardLabel, type LogEntry } from "./log";

const nine: Card = { deck: "red", suit: "hearts", value: 9 };
const moved = (from: Zone, to: Zone): ServerEvent => ({ type: "card_moved", from, to, card: nine });
const turn = (seat: number, ended_by: "move" | "timeout" | "stuck"): ServerEvent => ({ type: "turn", seat, number: 2, ends_at: 0, ended_by });
const logOf = (...events: ServerEvent[]) => events.reduce<LogEntry[]>(addToLog, []);

describe("addToLog", () => {
  it("joins the cards of one draw into a line", () => {
    const draw = (seat: number) => moved({ zone: "dealer" }, { zone: "hand", seat, index: 0 });
    expect(logOf(draw(0), draw(0), draw(1))).toEqual([
      { kind: "drew", seat: 0, count: 2 },
      { kind: "drew", seat: 1, count: 1 },
    ]);
  });

  it("notes cards played, and which came from the personal pile", () => {
    expect(logOf(moved({ zone: "personal", seat: 1 }, { zone: "scale", scale: 2 }), moved({ zone: "hand", seat: 0, index: 3 }, { zone: "side", seat: 0, stack: 1 }))).toEqual([
      { kind: "played", seat: 1, card: nine, fromPersonal: true, to: { zone: "scale", index: 2 } },
      { kind: "played", seat: 0, card: nine, fromPersonal: false, to: { zone: "side", index: 1 } },
    ]);
  });

  it("blames a lost turn on the player whose turn it was", () => {
    expect(logOf(turn(1, "move"), turn(1, "timeout"), turn(0, "stuck"))).toEqual([
      { kind: "timeout", seat: 0 },
      { kind: "stuck", seat: 1 },
    ]);
  });

  it("starts over with each game", () => {
    const started = { type: "game_started" } as ServerEvent;
    expect(logOf(turn(1, "timeout"), started)).toEqual([{ kind: "started" }]);
  });
});

it("writes cards short", () => {
  expect(cardLabel(nine)).toBe("9♥");
  expect(cardLabel({ deck: "blue", suit: "spades", value: 13 })).toBe("K♠");
});
