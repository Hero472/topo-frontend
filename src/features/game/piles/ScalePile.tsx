import { KING, type Card } from "../../../net";
import { cn } from "../../../shared/lib/cn";
import { cardKey } from "../cards/cardKey";
import { cardWidth, type CardSize } from "../cards/cardWidth";
import { PileCard } from "./PileCard";
import { CornerBadge, EmptySlot, HintLabel } from "./parts";
import { usePileTarget } from "./usePileTarget";

const ranks: Record<number, string> = { 11: "J", 12: "Q" };

interface Props {
  /** The scale's cards, its Ace first. */
  cards: Card[];
  stackId: string;
  emptyLabel: string;
  size?: CardSize;
  /** Show every card in full, asked for by a tap. Only offered when some are covered. */
  onOpen?: () => void;
}

/**
 * A scale: a squared pile, its last card on top. They run in order from the
 * Ace, so that card tells the rest; a King, which is wild, also shows what it stands for.
 */
export function ScalePile({ cards, stackId, emptyLabel, size, onOpen }: Readonly<Props>) {
  const { ref, hint, className, onClick } = usePileTarget(stackId, cards.length > 1 ? onOpen : undefined);
  const value = cards.length;

  return (
    <div ref={ref} data-pile={stackId} onClick={onClick} className={cn(cardWidth(size), "relative", className)}>
      {value === 0 && <EmptySlot label={emptyLabel} size={size} />}
      {/* The card under the top one shows while the top one is still on its way. */}
      {cards.slice(-2).map((card, i, shown) => {
        const last = i === shown.length - 1;
        const index = value - shown.length + i;
        return (
          <PileCard
            key={`${cardKey(card)}-${index}`}
            card={card}
            stackId={stackId}
            index={index}
            size={size}
            className={last ? "relative" : "absolute inset-0"}
          />
        );
      })}
      {cards.at(-1)?.value === KING && <CornerBadge>{ranks[value] ?? value}</CornerBadge>}
      <HintLabel hint={hint} />
    </div>
  );
}
