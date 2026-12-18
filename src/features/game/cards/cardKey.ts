import { isFaceUp, type CardView } from "../../../net";

/** A name for a card: its face, or only its deck for a card face down. */
export function cardKey(card: CardView): string {
  return isFaceUp(card) ? `${card.deck}-${card.suit}-${card.value}` : `${card.deck}-back`;
}
