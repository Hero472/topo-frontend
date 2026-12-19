import type { BoardView } from "../../../net";
import { t } from "../../../shared/i18n";
import { cn } from "../../../shared/lib/cn";
import type { CardSize } from "../cards/cardWidth";
import { HandFan, SquarePile, StackFan } from "../piles";
import { personalPile } from "../piles/personalPile";

interface Props {
  board: BoardView;
  /** Ids for the piles: "" for you, "opponent-" across the table. */
  idPrefix: string;
  /** Side stacks and personal pile. */
  size: CardSize;
  handSize: CardSize;
  /** How far long side stacks reach, as in StackFan. */
  spread?: number;
  /** The opponent's hand sits beyond their stacks, at the top; yours sits in front of you. */
  handAbove?: boolean;
  className?: string;
  /** A side stack (from 0) was tapped to see all its cards. */
  onOpenStack?: (stack: number) => void;
}

/**
 * One player's side of the table, as it lies in front of them: the four
 * side stacks fanned so every card shows, the personal pile to their
 * right, and the hand.
 */
export function BoardSide({ board, idPrefix, size, handSize, spread, handAbove = false, className, onOpenStack }: Readonly<Props>) {
  const hand = (
    <HandFan cards={board.hand} stackId={`${idPrefix}hand`} emptyLabel={t("board.noCards")} size={handSize} />
  );

  return (
    <section className={cn("flex flex-col items-center gap-1 sm:gap-2", className)}>
      {handAbove && hand}
      <div className="flex items-start justify-center gap-3 sm:gap-6">
        <div className="flex items-start gap-1 sm:gap-2">
          {board.side.map((stack, index) => (
            <StackFan
              key={index}
              cards={stack}
              stackId={`${idPrefix}side-${index + 1}`}
              emptyLabel={t("board.side")}
              onOpen={onOpenStack && (() => onOpenStack(index))}
              size={size}
              spread={spread}
            />
          ))}
        </div>
        <SquarePile
          {...personalPile(board)}
          count={board.personal.count}
          stackId={`${idPrefix}personal`}
          emptyLabel={t("board.personal")}
          pickable
          size={size}
        />
      </div>
      {!handAbove && hand}
    </section>
  );
}
