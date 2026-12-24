import type { CSSProperties } from "react";
import type { CardView } from "../../net";
import { cn } from "../../shared/lib/cn";
import { cardKey } from "../game/cards/cardKey";
import PlayingCard from "../game/board/PlayingCard";

/** A few cards held as a small fan: a picture, not a pile, so taps and scrolling go through it. */
export function CardRow({ cards, width, className }: Readonly<{ cards: CardView[]; width: number; className?: string }>) {
  // Many cards close up, to take no more room than three.
  const overlap = cards.length > 3 ? 0.68 : 0.45;
  const middle = (cards.length - 1) / 2;
  return (
    <div aria-hidden="true" className={cn("pointer-events-none flex justify-center", className)}>
      {cards.map((card, i) => (
        <div
          key={`${cardKey(card)}-${i}`}
          style={{ marginLeft: i === 0 ? 0 : width * -overlap, transform: `translateY(${Math.abs(i - middle) * 3}px) rotate(${(i - middle) * 7}deg)` }}
        >
          <PlayingCard card={card} style={{ "--card": `${width}px` } as CSSProperties} />
        </div>
      ))}
    </div>
  );
}
