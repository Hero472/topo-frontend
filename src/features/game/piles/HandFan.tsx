import type { CardView } from "../../../net";
import { cn } from "../../../shared/lib/cn";
import type { CardSize } from "../cards/cardWidth";
import { cardKey } from "../cards/cardKey";
import { usePlay } from "../play/PlayContext";
import { PileCard } from "./PileCard";

interface Props {
  cards: CardView[];
  stackId: string;
  emptyLabel: string;
  size?: CardSize;
}

/** Each card but the last takes this much room; the next one covers the rest. About 62% of a card. */
const slot: Record<CardSize, string> = {
  xs: "w-6 sm:w-7.5 max-md:tall:w-8 md:w-12",
  sm: "w-9 sm:w-10 md:w-12",
  md: "w-10 sm:w-12 md:w-15 lg:w-17",
};
/** A card's height, so an empty hand keeps its room. */
const height: Record<CardSize, string> = {
  xs: "h-[56px] sm:h-[67px] max-md:tall:h-[73px] md:h-[112px]",
  sm: "h-[78px] sm:h-[90px] md:h-[112px]",
  md: "h-[90px] sm:h-[112px] md:h-[134px] lg:h-[157px]",
};

/** A hand, held as a fan: cards overlap side by side, each one's corner showing. Any card can be picked up. */
export function HandFan({
  cards,
  stackId,
  emptyLabel,
  size = "md",
}: Readonly<Props>) {
  const play = usePlay();

  return (
    <div data-pile={stackId} className="flex justify-center px-1 pt-2">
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
            play.canPick(stackId, i) && "hover:-translate-y-1",
          )}
        >
          <PileCard card={card} stackId={stackId} index={i} pickable size={size} />
        </div>
      ))}
    </div>
  );
}
