import type { Card } from "../../../net";
import type { Box } from "./useMotionStore";

/** A card thrown up in the air, from where it starts to where it is gone. */
export interface BurstCard {
  card: Card;
  /** Its top left corner and width at the start, in px. */
  left: number;
  top: number;
  width: number;
  /** In ms. */
  delay: number;
  duration: number;
  keyframes: Keyframe[];
}

/** The cards that fly: aces and court cards, every suit and deck. */
const SUITS = ["hearts", "spades", "diamonds", "clubs"] as const;
const DECKS = ["red", "blue"] as const;
const VALUES = [13, 1, 12, 11];

/** Cards set off within this time, in ms. */
const SPREAD_MS = 200;
/** Points along the way; between them it goes in a straight line. */
const STEPS = 14;

/**
 * `count` cards thrown up from a pile, each with its own height, side and
 * spin, falling until they are below a screen `height` px tall.
 */
export function makeBurst(from: Box, count: number, height: number, random: () => number = Math.random): BurstCard[] {
  const between = (min: number, max: number) => min + (max - min) * random();
  // In screens, so it takes as long on a phone as on a desktop.
  const gravity = 2.6 * height;
  const cardHeight = from.width * 1.4;

  return Array.from({ length: count }, (_, i) => {
    const rise = between(0.2, 0.6) * height;
    const up = Math.sqrt((2 * rise) / gravity);
    // Past the edge by more than a card, however it is turned.
    const fall = rise + Math.max(0, height - from.top) + cardHeight;
    const seconds = up + Math.sqrt((2 * fall) / gravity);
    // Evenly to both sides, so it opens like a fan.
    const aim = count > 1 ? (i / (count - 1)) * 2 - 1 : 0;
    const across = (aim + between(-0.2, 0.2)) * 0.32 * height;
    const spin = between(180, 540) * (aim < 0 ? -1 : 1);

    const keyframes = Array.from({ length: STEPS + 1 }, (_, step) => {
      const t = (step / STEPS) * seconds;
      const y = (gravity * t * t) / 2 - gravity * up * t;
      return { transform: `translate(${(across * t).toFixed(1)}px, ${y.toFixed(1)}px) rotate(${((spin * t) / seconds).toFixed(1)}deg)` };
    });

    return {
      card: { deck: DECKS[i % 2], suit: SUITS[i % 4], value: VALUES[(i >> 2) % 4] },
      left: from.left,
      top: from.top,
      width: from.width,
      delay: between(0, SPREAD_MS),
      duration: seconds * 1000,
      keyframes,
    };
  });
}
