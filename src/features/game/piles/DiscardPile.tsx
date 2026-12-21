import { SCALE_LENGTH, type Card } from "../../../net";
import { t } from "../../../shared/i18n";
import { cn } from "../../../shared/lib/cn";
import { cardWidth, type CardSize } from "../cards/cardWidth";
import { DISCARD_PILE } from "../play/stackIds";
import PlayingCard from "../board/PlayingCard";
import { PileCard } from "./PileCard";
import { CornerBadge, EmptySlot } from "./parts";
import { usePileTarget } from "./usePileTarget";

interface Props {
  /** The cards of finished scales, oldest first. */
  cards: Card[];
  size?: CardSize;
  /** Show every card in full, asked for by a tap. */
  onOpen?: () => void;
}

/** Where finished scales go: a squared pile, face up. Nothing is played on it or taken from it. */
export function DiscardPile({ cards, size, onOpen }: Readonly<Props>) {
  const { ref, className, onClick } = usePileTarget(DISCARD_PILE, cards.length > 0 ? onOpen : undefined);
  const top = cards.at(-1);
  // What shows while a finished scale is still on its way: the pile as it was before it.
  const before = cards.at(-1 - SCALE_LENGTH);

  return (
    <div ref={ref} data-pile={DISCARD_PILE} onClick={onClick} className={cn(cardWidth(size), "relative", className)}>
      {before ? <PlayingCard card={before} size={size} /> : <EmptySlot label={t("board.discard")} size={size} />}
      {top && (
        <PileCard card={top} stackId={DISCARD_PILE} index={cards.length - 1} size={size} className="absolute inset-0" />
      )}
      {cards.length > 1 && <CornerBadge>{cards.length}</CornerBadge>}
    </div>
  );
}
