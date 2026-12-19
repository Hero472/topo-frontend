import type { CardSize } from "../cards/cardWidth";
import type { CardView } from "../../../net";
import { cn } from "../../../shared/lib/cn";
import PlayingCard from "../board/PlayingCard";
import { cardKey } from "../cards/cardKey";
import { useDrag } from "../drag/useDrag";
import { useDragStore } from "../drag/useDragStore";
import type { CardDropEvent } from "../drag/useDropTarget";

interface Props {
  card: CardView;
  stackId: string;
  draggable?: boolean;
  onCardDrop?: (event: CardDropEvent) => void;
  size?: CardSize;
  className?: string;
}

/** A card in a pile that can be picked up. While dragged, a faint copy stays behind. */
export function PileCard({ card, stackId, draggable = false, onCardDrop, size, className }: Readonly<Props>) {
  const drag = useDrag({ card, stackId, enabled: draggable, onDrop: onCardDrop });
  const dragging = useDragStore(
    (s) => s.dragging && s.sourceStackId === stackId && s.card != null && cardKey(s.card) === cardKey(card),
  );

  return (
    <div
      className={cn(draggable && "cursor-grab active:cursor-grabbing", className)}
      style={{ opacity: dragging ? 0.35 : 1 }}
      onPointerDown={draggable ? drag.onPointerDown : undefined}
    >
      <PlayingCard card={card} size={size} />
    </div>
  );
}
