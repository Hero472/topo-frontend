import type { CardSize } from "../cards/cardWidth";
import type { CardView, DeckColor } from "../../../net";
import { cn } from "../../../shared/lib/cn";
import PlayingCard from "../board/PlayingCard";
import { cardWidth } from "../cards/cardWidth";
import { PileCard } from "./PileCard";
import { CornerBadge, EmptySlot, HintLabel } from "./parts";
import { usePileTarget } from "./usePileTarget";

/** Cards drawn under the top one: enough to look like a pile, few enough to stay light. */
const MAX_UNDER = 3;

interface Props {
  /** The card on top, face up or down. */
  top: CardView | null;
  /** The decks of the cards under it, nearest first. */
  under: DeckColor[];
  count: number;
  stackId: string;
  emptyLabel: string;
  /** The top card can be picked up (the personal pile's can; the draw pile is only tapped). */
  pickable?: boolean;
  size?: CardSize;
}

/** A squared pile, as the personal pile and the draw pile: only the top card shows. */
export function SquarePile({ top, under, count, stackId, emptyLabel, pickable = false, size }: Readonly<Props>) {
  const { ref, hint, className, onClick } = usePileTarget(stackId);
  const edges = under.slice(0, MAX_UNDER);

  return (
    <div ref={ref} data-pile={stackId} onClick={onClick} className={cn(cardWidth(size), "relative", className)}>
      {top === null ? (
        <EmptySlot label={emptyLabel} size={size} />
      ) : (
        <>
          {/* The edges of the next cards peek out below and to the right, farthest at the back. */}
          {edges
            .map((deck, i) => (
              <div
                key={i}
                className="absolute inset-0"
                style={{ transform: `translate(${(i + 1) * 2}px, ${(i + 1) * 2}px)` }}
              >
                <PlayingCard card={{ deck }} size={size} />
              </div>
            ))
            .reverse()}
          <PileCard card={top} stackId={stackId} index={count - 1} pickable={pickable} size={size} className="relative" />
          {count > 1 && <CornerBadge>{count}</CornerBadge>}
        </>
      )}
      <HintLabel hint={hint} />
    </div>
  );
}
