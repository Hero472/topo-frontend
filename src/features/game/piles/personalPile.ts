import type { BoardView, CardView, DeckColor } from "../../../net";

/**
 * A personal pile as a SquarePile draws it: the card on top, and the decks of the cards
 * under it, nearest first. When the server hides the top card, the nearest back shows instead.
 */
export function personalPile(board: BoardView): { top: CardView | null; under: DeckColor[] } {
  const { top, colors } = board.personal;
  if (top) return { top, under: colors };
  const [next, ...rest] = colors;
  return next ? { top: { deck: next }, under: rest } : { top: null, under: [] };
}
