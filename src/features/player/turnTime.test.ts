import { describe, expect, it } from "vitest";
import { DEFAULT_TURN_SECONDS, formatTurnTime, parseTurnSeconds } from "./turnTime";

describe("parseTurnSeconds", () => {
  it("keeps a saved choice", () => {
    expect(parseTurnSeconds("30")).toBe(30);
    expect(parseTurnSeconds("300")).toBe(300);
  });

  it("falls back to the default for anything else", () => {
    expect(parseTurnSeconds(null)).toBe(DEFAULT_TURN_SECONDS);
    expect(parseTurnSeconds("45")).toBe(DEFAULT_TURN_SECONDS);
    expect(parseTurnSeconds("abc")).toBe(DEFAULT_TURN_SECONDS);
  });
});

describe("formatTurnTime", () => {
  it("uses seconds under a minute and minutes after", () => {
    expect(formatTurnTime(30)).toBe("30 s");
    expect(formatTurnTime(60)).toBe("1 min");
    expect(formatTurnTime(180)).toBe("3 min");
  });
});
