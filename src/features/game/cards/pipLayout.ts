/**
 * Where the suit symbols (pips) go on a number card, in the card's 50 × 70 drawing.
 * The classic layout: two columns with a middle one, mirrored top to bottom.
 */
export const CARD_WIDTH = 50;
export const CARD_HEIGHT = 70;

const L = 18;
const C = 25;
const R = 32;
const TOP = 18;
const BOTTOM = 52;
const MID = 35;
const UPPER = 29.3; // the 9 and 10 have four rows
const LOWER = 40.7;

type Pip = readonly [x: number, y: number];

const corners: Pip[] = [[L, TOP], [R, TOP], [L, BOTTOM], [R, BOTTOM]];
const sides: Pip[] = [[L, MID], [R, MID]];
const fourRows: Pip[] = [...corners, [L, UPPER], [R, UPPER], [L, LOWER], [R, LOWER]];

const layouts: Record<number, Pip[]> = {
  2: [[C, TOP], [C, BOTTOM]],
  3: [[C, TOP], [C, MID], [C, BOTTOM]],
  4: corners,
  5: [...corners, [C, MID]],
  6: [...corners, ...sides],
  7: [...corners, ...sides, [C, (TOP + MID) / 2]],
  8: [...corners, ...sides, [C, (TOP + MID) / 2], [C, (MID + BOTTOM) / 2]],
  9: [...fourRows, [C, MID]],
  10: [...fourRows, [C, (TOP + UPPER) / 2], [C, (LOWER + BOTTOM) / 2]],
};

/** The pips of a card from 2 to 10; none for an Ace or a face card. */
export function pipLayout(value: number): readonly Pip[] {
  return layouts[value] ?? [];
}

/** Pips below the middle are drawn upside down, as on a real card. */
export function isUpsideDown([, y]: Pip): boolean {
  return y > CARD_HEIGHT / 2;
}
