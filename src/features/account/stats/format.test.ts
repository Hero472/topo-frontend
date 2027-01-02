import { expect, it } from "vitest";
import { lead, playTime, winRate } from "./format";

const results = (wins: number, losses: number, draws = 0) => ({ games: wins + losses + draws, wins, losses, draws });

it("counts draws in the win rate", () => {
  expect(winRate(results(0, 0))).toBe("–");
  expect(winRate(results(2, 1))).toBe("67%");
  expect(winRate(results(1, 0, 1))).toBe("50%");
});

it("writes time in hours and minutes", () => {
  const minute = 60_000;
  expect([0, 59_999, minute, 59 * minute, 60 * minute, 1501.9 * minute, 6059 * minute].map(playTime)).toEqual([
    "0 min", "< 1 min", "1 min", "59 min", "1 h 0 min", "25 h 1 min", "100 h",
  ]);
});

it("says who is ahead, whatever the draws", () => {
  expect([results(3, 1), results(1, 3), results(2, 2, 5)].map(lead)).toEqual(["ahead", "behind", "even"]);
});
