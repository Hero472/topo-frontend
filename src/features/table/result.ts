import type { RoomView } from "../../net";

/** "0:07", "4:32", "61:05". */
export function formatDuration(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/**
 * The last game's result, while it still concerns whoever is at the table.
 * The server keeps it until the next game, but starts the score over when
 * someone new sits down: an empty score means the result isn't theirs.
 * Someone asking for the free seat also comes first.
 */
export function resultToShow({ last_result, score, seats, seat_requests }: Pick<RoomView, "last_result" | "score" | "seats" | "seat_requests">) {
  if (!last_result || score.wins[0] + score.wins[1] + score.draws === 0) return null;
  if (seats.includes(null) && seat_requests.length > 0) return null;
  return last_result;
}
