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

/**
 * The step as a CSS length, for a card whose container is as wide as it. It closes
 * up to MIN as useFitTable turns --squeeze up to 1.
 */
export function fanGap(count: number, spread: number): string {
  const step = fanStep(count, spread);
  return `calc(${step}cqw - ${step - MIN_STEP}cqw * var(--squeeze, 0))`;
}
