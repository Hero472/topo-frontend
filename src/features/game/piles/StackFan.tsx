import type { CardSize } from "../cards/cardWidth";
import type { CardView } from "../../../net";
import { cn } from "../../../shared/lib/cn";
import { cardWidth } from "../cards/cardWidth";
import { cardKey } from "../cards/cardKey";
import { useDropTarget, type CardDropEvent } from "../drag/useDropTarget";
import { fanStep } from "./fanStep";
import { PileCard } from "./PileCard";
import { dropRing } from "./dropRing";
import { EmptySlot } from "./parts";

interface Props {
  cards: CardView[];
  stackId: string;
  emptyLabel: string;
  /** Only the top card can be picked up. */
  draggable?: boolean;
  onCardDrop?: (event: CardDropEvent) => void;
  allowedSourceIds?: string[];
  size?: CardSize;
  /** How far the fan may reach below its first card before closing up, in % of a card's width. */
  spread?: number;
}

/**
 * Cards fanned downwards, as side stacks and scales lie on the table: every card shows its
 * corner, the last one shows whole.
 */
export function StackFan({
  cards,
  stackId,
  emptyLabel,
  draggable = false,
  onCardDrop,
  allowedSourceIds,
  size,
  spread = 200,
}: Readonly<Props>) {
  const { ref, dragOver } = useDropTarget({ stackId, allowedSourceIds });
  const step = fanStep(cards.length, spread);

  return (
    // The fan is a size container, so the gaps between cards scale with the card (cqw).
    <div ref={ref} className={cn(cardWidth(size), "@container rounded-[7%/5%] transition-shadow", dropRing(dragOver))}>
      {cards.length === 0 && <EmptySlot label={emptyLabel} size={size} />}
      {cards.map((card, i) => {
        const last = i === cards.length - 1;
        return (
          <div key={`${cardKey(card)}-${i}`} style={last ? undefined : { height: `${step}cqw` }}>
            <PileCard card={card} stackId={stackId} draggable={draggable && last} onCardDrop={onCardDrop} size={size} />
          </div>
        );
      })}
    </div>
  );
}
