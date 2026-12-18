import type { Card } from "../../../protocol/types";

export function cardKey(card: Card): string {
  return `${card.deck}-${card.suit}-${card.value}`;
}