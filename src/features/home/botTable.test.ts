import { describe, expect, it } from "vitest";
import { botRoomSettings, BOTS, parseBotChoice } from "./botTable";

describe("parseBotChoice", () => {
  it("keeps a bot the server offers", () => {
    for (const bot of BOTS) expect(parseBotChoice(bot)).toBe(bot);
  });

  it("falls back to the easiest bot", () => {
    for (const raw of [null, "", "neural", "SEARCH", "net-128-64-v1", "toString"]) expect(parseBotChoice(raw)).toBe("rex");
  });

  it("keeps a choice saved under the old names", () => {
    expect(parseBotChoice("rules")).toBe("rex");
    expect(parseBotChoice("search")).toBe("lenora");
  });

  it("offers the four levels in order", () => {
    expect(BOTS).toEqual(["rex", "lenora", "joule", "winston"]);
  });
});

describe("botRoomSettings", () => {
  it("makes a private table with the bot, nobody watching", () => {
    expect(botRoomSettings("winston", 90)).toEqual({
      name: "",
      turn_seconds: 90,
      visibility: "private",
      allow_spectators: false,
      chat: true,
      bot: "winston",
    });
  });
});
