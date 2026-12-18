import type { BoardView, CardView } from "../../../net";

/**
 * The personal pile as cards to draw, bottom first: the backs of the cards under
 * the top one (the server lists their decks nearest first), then the top card.
 */
export function personalPileCards(board: BoardView): CardView[] {
  const under: CardView[] = [...board.personal.colors].reverse().map((deck) => ({ deck }));
  return board.personal.top ? [...under, board.personal.top] : under;
}
