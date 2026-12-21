import type { CardView } from "../../../net";
import { cn } from "../../../shared/lib/cn";
import { cardHeight, cardSlot, type CardSize } from "../cards/cardWidth";
import { cardKey } from "../cards/cardKey";
import { usePlay } from "../play/PlayContext";
import { PileCard } from "./PileCard";

interface Props {
  cards: CardView[];
  stackId: string;
  emptyLabel: string;
  size?: CardSize;
}

/** A hand, held as a fan: cards overlap side by side, each one's corner showing. Any card can be picked up. */
export function HandFan({
  cards,
  stackId,
  emptyLabel,
  size = "md",
}: Readonly<Props>) {
  const play = usePlay();

  return (
    <div data-pile={stackId} className="flex shrink-0 justify-center px-1 pt-2">
      {cards.length === 0 && (
        <div className={cn(cardHeight(size), "flex items-center text-xs font-medium text-foreground-quaternary")}>
          {emptyLabel}
        </div>
      )}
      {cards.map((card, i) => (
        <div
          key={`${cardKey(card)}-${i}`}
          className={cn(
            "transition-transform duration-150",
            i < cards.length - 1 && cardSlot(size),
            play.canPick(stackId, i) && "hover:-translate-y-1",
          )}
        >
          <PileCard card={card} stackId={stackId} index={i} pickable size={size} />
        </div>
      ))}
    </div>
  );
}
