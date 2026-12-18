import type { Suit } from "../../../net";

/** Drawn in a 10 × 10 box, so every device shows the same symbol (text glyphs can turn into emoji). */
const shapes: Record<Suit, React.ReactNode> = {
  hearts: (
    <path d="M5 9.3C5 9.3.6 6.3.6 3.4.6 1.9 1.8.8 3.1.8 4 .8 4.6 1.3 5 2 5.4 1.3 6 .8 6.9.8 8.2.8 9.4 1.9 9.4 3.4 9.4 6.3 5 9.3 5 9.3Z" />
  ),
  diamonds: <path d="M5 .4 8.7 5 5 9.6 1.3 5Z" />,
  spades: (
    <path d="M5 .5C5 .5.7 3.8.7 6.2c0 1.4 1.1 2.3 2.4 2.3.7 0 1.3-.3 1.6-.8-.1.9-.5 1.5-1.1 1.9h2.8c-.6-.4-1-1-1.1-1.9.3.5.9.8 1.6.8 1.3 0 2.4-.9 2.4-2.3C9.3 3.8 5 .5 5 .5Z" />
  ),
  clubs: (
    <>
      <circle cx="5" cy="2.9" r="2.1" />
      <circle cx="2.6" cy="6" r="2.1" />
      <circle cx="7.4" cy="6" r="2.1" />
      <path d="M4.2 4.5h1.6v1.5H4.2ZM4.6 5.5c0 2.3-.4 3.4-1.1 4.1h3c-.7-.7-1.1-1.8-1.1-4.1Z" />
    </>
  ),
};

interface Props {
  suit: Suit;
  /** Centre of the symbol. */
  x: number;
  y: number;
  size: number;
  upsideDown?: boolean;
}

/** A suit symbol inside a card's SVG; it takes its colour from the card. */
export function SuitShape({ suit, x, y, size, upsideDown = false }: Readonly<Props>) {
  const scale = size / 10;
  const turn = upsideDown ? ` rotate(180 5 5)` : "";
  return <g transform={`translate(${x - size / 2} ${y - size / 2}) scale(${scale})${turn}`}>{shapes[suit]}</g>;
}
