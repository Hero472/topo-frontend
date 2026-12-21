import { isFaceUp, KING, MAX_SCALES, SIDE_STACKS, type Action, type BoardView, type Card, type GameView } from "../../../net";
import { ScaleManager } from "./ScaleManager";

/** Where a card you play comes from. Only a pile's top card can move. */
export type Source =
  | { from: "hand"; index: number }
  | { from: "personal" }
  | { from: "side"; stack: number };

/** Where it can go. */
export type Target = { to: "scale"; index: number } | { to: "side"; stack: number };

export interface Move {
  target: Target;
  /** What to send the server. */
  action: Action;
  /** Moving there passes the turn to the opponent. */
  endsTurn: boolean;
  /** Moving there wins the game. */
  wins: boolean;
}

/** The card `source` would move, or null if there is none (or you can't see it). */
export function sourceCard(board: BoardView, source: Source): Card | null {
  switch (source.from) {
    case "hand": {
      const card = board.hand[source.index];
      return card && isFaceUp(card) ? card : null;
    }
    case "personal":
      return board.personal.top;
    case "side":
      return board.side[source.stack]?.at(-1) ?? null;
  }
}

/**
 * Every move `board`'s owner can make with the card on `source`, as the
 * server's `GameState::apply_move` allows it once the turn's draw is done:
 * - a hand card goes on a scale, or on a side stack, which ends the turn;
 *   with an empty personal pile, putting your last hand card there wins
 * - a personal-pile card goes only on a scale (an Ace opens the first free
 *   slot, whichever you aim at); a King may also go on a side stack, and the
 *   turn goes on
 * - a side-stack card goes only on a scale; side stacks never swap cards
 */
export function legalMoves(game: GameView, board: BoardView, source: Source): Move[] {
  const card = sourceCard(board, source);
  if (!card) return [];

  const moves: Move[] = [];
  const toScale = (index: number, action: Action) =>
    moves.push({ target: { to: "scale", index }, action, endsTurn: false, wins: false });

  if (source.from === "personal" && card.value === 1) {
    // The server ignores the slot it is sent and opens the first free one.
    const index = ScaleManager.openScale(game.scales, card);
    if (index !== null) toScale(index, { type: "play_personal", scale_idx: index });
  } else {
    for (let index = 0; index < MAX_SCALES; index++) {
      if (!ScaleManager.canPlaceOnScale(game.scales, index, card)) continue;
      switch (source.from) {
        case "hand":
          toScale(index, { type: "play_hand", hand_idx: source.index, scale_idx: index });
          break;
        case "personal":
          toScale(index, { type: "play_personal", scale_idx: index });
          break;
        case "side":
          toScale(index, { type: "play_side", stack_idx: source.stack, scale_idx: index });
          break;
      }
    }
  }

  for (let stack = 0; stack < SIDE_STACKS; stack++) {
    const target: Target = { to: "side", stack };
    if (source.from === "hand") {
      const wins = board.personal.count === 0 && board.hand.length === 1;
      moves.push({
        target,
        action: { type: "move_to_side", hand_idx: source.index, stack_idx: stack },
        endsTurn: !wins,
        wins,
      });
    } else if (source.from === "personal" && card.value === KING) {
      moves.push({
        target,
        action: { type: "move_personal_to_side", stack_idx: stack },
        endsTurn: false,
        wins: false,
      });
    }
  }

  return moves;
}

/** The move from `source` onto `target`, or null if the rules don't allow it. */
export function findMove(game: GameView, board: BoardView, source: Source, target: Target): Move | null {
  return (
    legalMoves(game, board, source).find(
      (move) =>
        move.target.to === target.to &&
        (move.target.to === "scale"
          ? target.to === "scale" && move.target.index === target.index
          : target.to === "side" && move.target.stack === target.stack),
    ) ?? null
  );
}
