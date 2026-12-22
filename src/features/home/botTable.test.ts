import { describe, expect, it } from "vitest";
import { botRoomSettings, BOTS, parseBotChoice } from "./botTable";

describe("parseBotChoice", () => {
  it("keeps a bot the server offers", () => {
    for (const bot of BOTS) expect(parseBotChoice(bot)).toBe(bot);
  });

  it("falls back to the easiest bot", () => {
    for (const raw of [null, "", "neural", "SEARCH"]) expect(parseBotChoice(raw)).toBe("rules");
  });
});

describe("botRoomSettings", () => {
  it("makes a private table with the bot, nobody watching", () => {
    expect(botRoomSettings("search", 90)).toEqual({
      name: "",
      turn_seconds: 90,
      visibility: "private",
      allow_spectators: false,
      chat: true,
      bot: "search",
    });
  });
});
