import type { Card, DeckColor, Suit } from "../../../net";

const suits: Record<string, Suit> = { s: "spades", h: "hearts", c: "clubs", d: "diamonds" };
const faces: Record<string, number> = { A: 1, J: 11, Q: 12, K: 13 };

/**
 * Cards written the short way, so a lesson reads like a hand: `cards("As 10h Kd*")`.
 * Value, suit (s, h, c, d), and `*` for the blue deck instead of the red one.
 */
export function cards(text: string): Card[] {
  return text.split(/\s+/).filter(Boolean).map(card);
}

function card(text: string): Card {
  const match = /^(A|[2-9]|10|J|Q|K)([shcd])(\*?)$/.exec(text);
  if (!match) throw new Error(`Not a card: "${text}"`);
  const [, value, suit, blue] = match;
  return { deck: blue ? "blue" : "red", suit: suits[suit], value: faces[value] ?? Number(value) };
}

/** Tells the 104 cards apart. */
export function cardId(card: Card): string {
  return `${card.deck}-${card.suit}-${card.value}`;
}

/** Both decks, in a fixed mixed-up order: every deal of a lesson is the same. */
export function mixedDeck(): Card[] {
  const decks: DeckColor[] = ["red", "blue"];
  const all = decks.flatMap((deck) =>
    Object.values(suits).flatMap((suit) => Array.from({ length: 13 }, (_, i): Card => ({ deck, suit, value: i + 1 }))),
  );
  return shuffled(all, 1);
}

/** A shuffle that always gives the same order for the same `seed`. */
export function shuffled<T>(list: readonly T[], seed: number): T[] {
  const result = [...list];
  let state = seed >>> 0;
  for (let i = result.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((state / 2 ** 32) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
