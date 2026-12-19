import type { CardView } from "../../../net";
import { cn } from "../../../shared/lib/cn";
import type { CardSize } from "../cards/cardWidth";
import { cardKey } from "../cards/cardKey";
import { useDropTarget, type CardDropEvent } from "../drag/useDropTarget";
import { PileCard } from "./PileCard";
import { dropRing } from "./dropRing";

interface Props {
  cards: CardView[];
  stackId: string;
  emptyLabel: string;
  draggable?: boolean;
  onCardDrop?: (event: CardDropEvent) => void;
  allowedSourceIds?: string[];
  size?: CardSize;
}

/** Each card but the last takes this much room; the next one covers the rest. About 62% of a card. */
const slot: Record<CardSize, string> = {
  xs: "w-6 sm:w-7.5 md:w-12",
  sm: "w-9 sm:w-10 md:w-12",
  md: "w-10 sm:w-12 md:w-15 lg:w-17",
};
/** A card's height, so an empty hand keeps its room. */
const height: Record<CardSize, string> = {
  xs: "h-[56px] sm:h-[67px] md:h-[112px]",
  sm: "h-[78px] sm:h-[90px] md:h-[112px]",
  md: "h-[90px] sm:h-[112px] md:h-[134px] lg:h-[157px]",
};

/** A hand, held as a fan: cards overlap side by side, each one's corner showing. */
export function HandFan({
  cards,
  stackId,
  emptyLabel,
  draggable = false,
  onCardDrop,
  allowedSourceIds,
  size = "md",
}: Readonly<Props>) {
  const { ref, dragOver } = useDropTarget({ stackId, allowedSourceIds });

  return (
    <div ref={ref} className={cn("flex justify-center rounded-lg px-1 pt-2 transition-shadow", dropRing(dragOver))}>
      {cards.length === 0 && (
        <div className={cn(height[size], "flex items-center text-xs font-medium text-foreground-quaternary")}>
          {emptyLabel}
        </div>
      )}
      {cards.map((card, i) => (
        <div
          key={`${cardKey(card)}-${i}`}
          className={cn(
            "transition-transform duration-150",
            i < cards.length - 1 && slot[size],
            draggable && "hover:-translate-y-2",
          )}
        >
          <PileCard card={card} stackId={stackId} draggable={draggable} onCardDrop={onCardDrop} size={size} />
        </div>
      ))}
    </div>
  );
}
