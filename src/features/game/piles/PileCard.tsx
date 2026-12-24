import type { MouseEvent } from "react";
import type { CardSize } from "../cards/cardWidth";
import type { CardView } from "../../../net";
import { cn } from "../../../shared/lib/cn";
import PlayingCard from "../board/PlayingCard";
import { useDrag } from "../drag/useDrag";
import { shake } from "../motion/motion";
import { useDragStore } from "../drag/useDragStore";
import { usePlay } from "../play/PlayContext";

interface Props {
  card: CardView;
  stackId: string;
  /** Where the card sits in its pile. */
  index: number;
  /** The pile lets this card move (only a pile's top card can); the rules decide if it may now. */
  pickable?: boolean;
  size?: CardSize;
  className?: string;
}

/**
 * A card in a pile. When you may move it, drag it to a pile or tap it and
 * then tap the pile; picked, it lifts, and while dragged a faint copy stays.
 */
export function PileCard({ card, stackId, index, pickable = false, size, className }: Readonly<Props>) {
  const play = usePlay();
  const canPick = pickable && play.canPick(stackId, index);
  const drag = useDrag({
    card,
    stackId,
    index,
    enabled: canPick,
    onDrop: play.drop,
    onTap: () => play.tap(stackId, index),
  });
  const dragging = useDragStore((s) => (s.dragging || s.held) && s.sourceStackId === stackId && s.sourceIndex === index);
  const picked = !dragging && play.isPicked(stackId, index);

  const refuse = (e: MouseEvent<HTMLElement>) => {
    if (play.nudge(stackId, index)) shake(e.currentTarget);
  };
  // The tap was handled on pointer up; keep the pile and the table from handling it again.
  const onClick = canPick ? (e: MouseEvent) => e.stopPropagation() : pickable ? refuse : undefined;

  return (
    <div
      data-card={index}
      className={cn(
        "rounded-[7%/5%] transition-transform duration-150",
        canPick && "cursor-grab touch-none active:cursor-grabbing",
        !picked && play.cue?.(stackId, index) && "-translate-y-2 animate-cue ring-2 ring-brand-primary motion-reduce:animate-none",
        picked && "relative z-10 -translate-y-2 shadow-lg ring-2 ring-brand-primary",
        className,
      )}
      style={{ opacity: dragging ? 0.35 : 1 }}
      onPointerDown={canPick ? drag.onPointerDown : undefined}
      onClick={onClick}
    >
      <PlayingCard card={card} size={size} />
    </div>
  );
}
