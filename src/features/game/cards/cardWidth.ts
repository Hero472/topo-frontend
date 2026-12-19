/** How big a card is drawn: xs for the opponent's side (smaller only on phones, less so on tall ones), sm on the table, md for your hand. */
export type CardSize = "xs" | "sm" | "md";

// --fit is set by useFitTable when the table would be taller than the screen.
// Your hand gives up only half as much: it is what you read and touch most.
const shrinks = "[--card:calc(var(--w)*var(--fit,1))]";
const shrinksHalf = "[--card:calc(var(--w)*(1+var(--fit,1))/2)]";

const sizes: Record<CardSize, string> = {
  xs: `[--w:40px] sm:[--w:48px] max-md:tall:[--w:52px] md:[--w:80px] beside:md:[--w:72px] flat:[--w:48px] flat:md:[--w:48px] ${shrinks}`,
  sm: `[--w:56px] sm:[--w:64px] md:[--w:80px] beside:md:[--w:72px] flat:[--w:48px] flat:md:[--w:48px] ${shrinks}`,
  md: `[--w:64px] sm:[--w:80px] md:[--w:96px] lg:[--w:112px] beside:md:[--w:88px] flat:[--w:52px] flat:md:[--w:52px] ${shrinksHalf}`,
};

/** A card's width at each screen size; piles use it to size their slots. */
export const cardWidth = (size: CardSize = "md") => `${sizes[size]} w-(--card)`;

/** The room a card takes in a hand when the next one covers the rest. */
export const cardSlot = (size: CardSize = "md") => `${sizes[size]} w-[calc(var(--card)*0.62)]`;

export const cardHeight = (size: CardSize = "md") => `${sizes[size]} h-[calc(var(--card)*1.4)]`;
