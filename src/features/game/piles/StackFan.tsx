import type { CardSize } from "../cards/cardWidth";
import type { CardView } from "../../../net";
import { cn } from "../../../shared/lib/cn";
import { cardWidth } from "../cards/cardWidth";
import { cardKey } from "../cards/cardKey";
import { fanGap } from "./fanStep";
import { PileCard } from "./PileCard";
import { EmptySlot, HintLabel } from "./parts";
import { usePileTarget } from "./usePileTarget";

/** How far a fan may reach below its first card before closing up, in % of a card's width. */
const SPREAD = 200;

interface Props {
  cards: CardView[];
  stackId: string;
  emptyLabel: string;
  size?: CardSize;
  /** Show every card in full, asked for by a tap. Only offered when cards overlap. */
  onOpen?: () => void;
}

/**
 * Cards fanned downwards, as side stacks lie on the table: every card shows its
 * corner, the last one shows whole. Only the last one can be picked up.
 */
export function StackFan({ cards, stackId, emptyLabel, size, onOpen }: Readonly<Props>) {
  const { ref, hint, className, onClick } = usePileTarget(stackId, cards.length > 1 ? onOpen : undefined);
  const gap = fanGap(cards.length, SPREAD);

  return (
    // The fan is a size container, so the gaps between cards scale with the card (cqw).
    <div ref={ref} data-pile={stackId} onClick={onClick} className={cn(cardWidth(size), "@container relative", className)}>
      {cards.length === 0 && <EmptySlot label={emptyLabel} size={size} />}
      {cards.map((card, i) => {
        const last = i === cards.length - 1;
        return (
          <div key={`${cardKey(card)}-${i}`} style={last ? undefined : { height: gap }}>
            <PileCard card={card} stackId={stackId} index={i} pickable={last} size={size} />
          </div>
        );
      })}
      <HintLabel hint={hint} />
    </div>
  );
}
