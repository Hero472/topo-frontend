import { describe, expect, it } from "vitest";
import type { GameView, InRoom, Zone } from "../../net";
import { turnStep } from "../../net";
import { endingOf, finalState } from "./ending";

const side = (seat: number, stack: number): Zone => ({ zone: "side", seat, stack });

describe("endingOf", () => {
  it("celebrates your win from the stack your last card went to", () => {
    expect(endingOf({ winner: 1, reason: "cleared" }, 1, side(1, 2))).toMatchObject({ celebrate: true, sound: "win", wonAt: "side-3", from: "side-3" });
  });

  it("shows a loss at the opponent's stack, without celebrating, and sooner", () => {
    const lost = endingOf({ winner: 0, reason: "cleared" }, 1, side(0, 0));
    expect(lost).toMatchObject({ celebrate: false, sound: "lose", wonAt: "opponent-side-1" });
    expect(lost!.endsAt).toBeLessThan(endingOf({ winner: 1, reason: "cleared" }, 1, side(1, 0))!.endsAt);
  });

  it("celebrates the winner for someone watching, in silence", () => {
    expect(endingOf({ winner: 1, reason: "cleared" }, null, side(1, 3))).toMatchObject({ celebrate: true, sound: null, wonAt: "opponent-side-4" });
  });

  it("has no winning card when the other player left or ran out of time", () => {
    for (const reason of ["opponent_left", "opponent_gone", "missed_turns"] as const) {
      expect(endingOf({ winner: 0, reason }, 0, side(0, 2))).toMatchObject({ celebrate: true, wonAt: null, from: "side-2", landsAt: 0 });
    }
  });

  it("goes straight to the result of a draw", () => {
    expect(endingOf({ winner: null, reason: "no_moves_left" }, 0, side(0, 1))).toBeNull();
  });
});

it("finalState is the last board, with nobody to move", () => {
  const board = { boards: [], scales: [], turn: { seat: 0, number: 8, ends_at: 1 } } as unknown as GameView;
  const state = { status: "in_room", you: { seat: 0 }, room: { phase: "playing", game: {} }, turnDrawn: true } as unknown as InRoom;
  const after = finalState(state, { board });
  expect(after.room).toMatchObject({ phase: "playing", game: { boards: [], turn: { number: 8 } } });
  expect(turnStep(after)).toBe("wait");
});
