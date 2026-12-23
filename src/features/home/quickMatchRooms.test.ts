import { expect, test } from "vitest";
import type { PublicRoom, RoomSettings } from "../../net";
import { quickMatchRooms } from "./quickMatchRooms";

const room = (invite_code: string, settings: Partial<RoomSettings> = {}): PublicRoom => ({
  invite_code,
  host_name: "Alice",
  created_at: 1,
  settings: { name: "", turn_seconds: 60, allow_spectators: false, chat: true, visibility: "public", bot: null, ...settings },
});

test("only tables with quick match's own settings and your turn time count", () => {
  const rooms = [
    room("match"),
    room("slower", { turn_seconds: 180 }),
    room("named", { name: "Friday" }),
    room("watched", { allow_spectators: true }),
    room("silent", { chat: false }),
  ];
  expect(quickMatchRooms(rooms, 60).map((r) => r.invite_code)).toEqual(["match"]);
  expect(quickMatchRooms(rooms, 180).map((r) => r.invite_code)).toEqual(["slower"]);
  expect(quickMatchRooms(rooms, 30)).toEqual([]);
});
