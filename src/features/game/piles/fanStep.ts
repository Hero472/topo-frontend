/**
 * How far apart the cards of a vertical fan sit, as a percentage of the card's width.
 * A card is 140% as tall as it is wide.
 *
 * FULL shows a card's whole corner (rank and suit); MIN still shows the rank. A short
 * fan uses FULL; a longer one closes up to stay within `spread`, but never below MIN,
 * so every card in it can still be read. Tapping a fan shows it in full.
 */
export const FULL_STEP = 48;
export const MIN_STEP = 28;

export function fanStep(count: number, spread: number): number {
  if (count <= 1) return FULL_STEP;
  return Math.min(FULL_STEP, Math.max(MIN_STEP, spread / (count - 1)));
}
