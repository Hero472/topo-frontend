import type { Card, CardView, Scale } from "./bindings";

/** Scales on the table at once. */
export const MAX_SCALES = 8;
/** Cards that complete (and clear) a scale. */
export const SCALE_LENGTH = 12;
/** Side stacks per player. */
export const SIDE_STACKS = 4;
export const ACE = 1;
export const KING = 13;

/** A face-up card; a face-down one only shows its deck colour. */
export function isFaceUp(card: CardView): card is Card {
  return "suit" in card;
}

/**
 * Whether `scale` (null: an empty slot) takes `card`, as the server's
 * `Scale::accepts` decides it: an empty slot takes only an Ace; then each
 * card must be one higher than the scale's length; a King stands in for any
 * value, but not straight on another King; a full scale takes nothing.
 */
export function scaleAccepts(scale: Scale | null, card: Card): boolean {
  if (!scale || scale.cards.length === 0) return card.value === ACE;
  if (scale.cards.length >= SCALE_LENGTH) return false;
  if (card.value === KING) return scale.cards[scale.cards.length - 1].value !== KING;
  return card.value === scale.cards.length + 1;
}

/** The value the next card on `scale` stands for (a King counts as this). */
export function nextValue(scale: Scale | null): number {
  return (scale?.cards.length ?? 0) + 1;
}
