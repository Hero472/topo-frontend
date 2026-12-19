import type { BoardView, Card, DealerView, GameView, SeatView } from "./bindings";
import { currentGame, type InRoom, type RoomState } from "./roomReducer";

export { currentGame };

export function inRoom(state: RoomState): state is InRoom {
  return state.status === "in_room";
}

/** Your seat (0 or 1), or null for a spectator or before the welcome. */
export function mySeat(state: RoomState): number | null {
  return inRoom(state) ? state.you.seat : null;
}

/** The other player's seat, from your side of the table (seat 1 for a spectator). */
export function opponentSeat(state: RoomState): number {
  const seat = mySeat(state);
  return seat === null ? 1 : 1 - seat;
}

/** The seat drawn at the bottom of the screen: yours, or seat 0 for a spectator. */
export function bottomSeat(state: RoomState): number {
  return mySeat(state) ?? 0;
}

export function seatView(state: RoomState, seat: number): SeatView | null {
  return inRoom(state) ? (state.room.seats[seat] ?? null) : null;
}

export function boardOf(game: GameView, seat: number): BoardView | undefined {
  return game.boards.find((b) => b.seat === seat);
}

/** The discard pile, oldest card first. Servers from before it was sent leave it out. */
export function discardOf(dealer: Partial<DealerView>): Card[] {
  return dealer.discard ?? [];
}

export function isHost(state: RoomState): boolean {
  return inRoom(state) && state.you.seat !== null && state.room.host === state.you.seat;
}

export function isMyTurn(state: RoomState): boolean {
  const game = currentGame(state);
  return game !== null && game.turn.seat === mySeat(state);
}

/**
 * What you may do now:
 * - `draw`: your turn just began; draw first
 * - `play`: drawn; play cards, and end the turn by moving one to a side stack
 * - `unknown`: your turn, but you joined mid-turn: try a draw (an error means it's done)
 * - `wait`: not your turn, or no game
 */
export function turnStep(state: RoomState): "draw" | "play" | "unknown" | "wait" {
  if (!inRoom(state) || !isMyTurn(state)) return "wait";
  if (state.turnDrawn === null) return "unknown";
  return state.turnDrawn ? "play" : "draw";
}

/** The server's clock now, in Unix ms. Compare every server time with this. */
export function serverNow(state: RoomState, now: number = Date.now()): number {
  return inRoom(state) ? now + state.clockOffset : now;
}

/** Milliseconds until a server time (0 once passed). */
export function msUntil(state: RoomState, serverTime: number, now: number = Date.now()): number {
  return Math.max(0, serverTime - serverNow(state, now));
}
