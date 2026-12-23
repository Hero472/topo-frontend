import type { PublicRoom } from "../../net";

/**
 * The open tables a quick match with this turn time could seat you at. The
 * server takes only a table with exactly quick match's settings: no name, no
 * spectators, chat on (`quick_match` in the backend's `rooms.rs`).
 */
export function quickMatchRooms(rooms: readonly PublicRoom[], turnSeconds: number): PublicRoom[] {
  return rooms.filter(
    ({ settings }) => settings.turn_seconds === turnSeconds && settings.name === "" && !settings.allow_spectators && settings.chat,
  );
}
