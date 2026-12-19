import { describe, expect, it } from "vitest";
import type { GameResult, RoomView, SeatView } from "../../net";
import { formatDuration, resultToShow } from "./result";

describe("formatDuration", () => {
  it("writes minutes and two-digit seconds", () => {
    expect(formatDuration(7_900)).toBe("0:07");
    expect(formatDuration(272_000)).toBe("4:32");
    expect(formatDuration(3_665_000)).toBe("61:05");
  });
});

describe("resultToShow", () => {
  const last_result = { winner: 0 } as GameResult;
  const seat = (name: string): SeatView => ({ player_id: name, name, ready: false, connected: true });
  const room: Parameters<typeof resultToShow>[0] = {
    last_result,
    score: { wins: [1, 0], draws: 0 },
    seats: [seat("Alice"), seat("Bob")],
    seat_requests: [],
  };
  const alone: RoomView["seats"] = [seat("Alice"), null];

  it("shows the last game to the players of it, also once one has left", () => {
    expect(resultToShow(room)).toBe(last_result);
    expect(resultToShow({ ...room, score: { wins: [0, 0], draws: 1 } })).toBe(last_result);
    expect(resultToShow({ ...room, seats: alone })).toBe(last_result);
  });

  it("hides it before any game, from a new pair, and when someone asks for the seat", () => {
    expect(resultToShow({ ...room, last_result: null })).toBeNull();
    expect(resultToShow({ ...room, score: { wins: [0, 0], draws: 0 } })).toBeNull();
    expect(resultToShow({ ...room, seats: alone, seat_requests: [{ player_id: "c", name: "Carol" }] })).toBeNull();
  });
});
