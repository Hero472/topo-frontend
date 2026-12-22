import { describe, expect, it } from "vitest";
import { DEFAULT_CHOICES, parseTableChoices, toRoomSettings } from "./tableSettings";

describe("parseTableChoices", () => {
  it("keeps saved choices", () => {
    const saved = { visibility: "public", spectators: true, chat: false } as const;
    expect(parseTableChoices(JSON.stringify(saved))).toEqual(saved);
  });

  it("falls back to the defaults for nothing or something damaged", () => {
    for (const raw of [null, "", "{", "null", "3", "[]"]) {
      expect(parseTableChoices(raw)).toEqual(DEFAULT_CHOICES);
    }
  });

  it("replaces only the fields that are wrong", () => {
    expect(parseTableChoices('{"visibility":"secret","spectators":true,"chat":"yes"}')).toEqual({
      visibility: "private",
      spectators: true,
      chat: true,
    });
  });
});

describe("toRoomSettings", () => {
  it("fills in every setting and trims the name", () => {
    expect(toRoomSettings({ visibility: "public", spectators: true, chat: false }, 180, "  Mesa de Ana ")).toEqual({
      name: "Mesa de Ana",
      turn_seconds: 180,
      visibility: "public",
      allow_spectators: true,
      chat: false,
      bot: null,
    });
  });
});
