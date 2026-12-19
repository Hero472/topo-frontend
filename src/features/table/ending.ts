import type { GameResult, InRoom, Zone } from "../../net";
import { CARD_TRAVEL_MS } from "../game/motion/useCardMotion";
import { pileOf } from "../game/play/stackIds";

/** What the table shows between the last card and the result screen. */
export interface Ending {
  /** Cards burst from the winner's side: you won, or you are watching. Losing gets a quieter end. */
  celebrate: boolean;
  /** How it sounds; nothing when watching. */
  sound: "win" | "lose" | null;
  /** The pile the winning card went to, or null if the game ended without one. */
  wonAt: string | null;
  /** Where the cards burst from. */
  from: string;
  /** When the winning card lands, and when the result takes over, in ms. */
  landsAt: number;
  endsAt: number;
}

/** No seat has the turn once the game is over: the clock stops and nothing can be played. */
const NOBODY = -1;

/** How a game's end is shown to `you` (null when watching), given where the last card went. Null for a draw: straight to the result. */
export function endingOf(result: Pick<GameResult, "winner" | "reason">, you: number | null, lastMove: Zone | null): Ending | null {
  const { winner, reason } = result;
  if (winner === null) return null;
  const near = you ?? 0;
  const celebrate = you === null || winner === you;
  const wonAt = reason === "cleared" && lastMove?.zone === "side" && lastMove.seat === winner ? pileOf(lastMove, near) : null;

  let endsAt = 1500;
  if (celebrate) endsAt = wonAt ? 2500 : 2200;
  return {
    celebrate,
    sound: you === null ? null : winner === you ? "win" : "lose",
    wonAt,
    from: wonAt ?? pileOf({ zone: "side", seat: winner, stack: 1 }, near),
    landsAt: wonAt ? CARD_TRAVEL_MS[winner === you ? "yours" : "theirs"] : 0,
    endsAt,
  };
}

/** The room as the game ended: the last board, every hand face up, with nobody to move. */
export function finalState(state: InRoom, { board }: Pick<GameResult, "board">): InRoom {
  const game = { ...board, turn: { ...board.turn, seat: NOBODY } };
  return { ...state, room: { ...state.room, phase: "playing", game } };
}
